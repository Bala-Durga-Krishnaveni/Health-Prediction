import csv
import io
import os
import sys
from flask import Blueprint, Response, request, jsonify
from datetime import datetime, timedelta, timezone
from sqlalchemy import func, and_, or_
import traceback

# Path setup
backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)

from extensions import db
from ml.routes.auth import token_required, admin_required
from ml.routes.anemia import AnaemiaAnalyzer
from ml.routes.pcod import PCODAnalyzer
from ..models.anaemia import AnaemiaCheck as AnemiaCheck
from ..models.pcod import PCODCheck
from ..models.combined import CombinedCheck
from ..models.users import User


admin_bp = Blueprint("admin", __name__)

# ================= HELPER FUNCTIONS =================
def get_date_filter(period):
    """Get timezone-aware datetime filter based on period"""
    now = datetime.now(timezone.utc)
    if period == 'today':
        return now.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == 'week':
        return now - timedelta(days=7)
    elif period == 'month':
        return now - timedelta(days=30)
    else:  # 'all'
        return datetime(1970, 1, 1, tzinfo=timezone.utc)

# ================= DASHBOARD =================
@admin_bp.route("/dashboard", methods=["GET"])
@token_required
@admin_required
def get_dashboard(current_user):
    """Get admin dashboard statistics"""
    try:
        print(f"\n📊 Admin Dashboard requested by user {current_user.id}")
        
        period = request.args.get('period', 'week')
        date_filter = get_date_filter(period)
        
        # Total users
        total_users = User.query.count()
        
        # Count checks by type
        anemia_checks = AnemiaCheck.query.filter(
            AnemiaCheck.created_at >= date_filter
        ).count()
        
        pcod_checks = PCODCheck.query.filter(
            PCODCheck.created_at >= date_filter
        ).count()
        
        combined_checks = CombinedCheck.query.filter(
            CombinedCheck.created_at >= date_filter
        ).count()
        
        # Blockchain records (all verified records)
        blockchain_records = (
            AnemiaCheck.query.filter(AnemiaCheck.blockchain_verified == True).count() +
            PCODCheck.query.filter(PCODCheck.blockchain_verified == True).count() +
            CombinedCheck.query.filter(CombinedCheck.blockchain_verified == True).count()
        )
        
        # Get recent activity
        recent_anemia = AnemiaCheck.query.order_by(
            AnemiaCheck.created_at.desc()
        ).limit(5).all()
        
        recent_pcod = PCODCheck.query.order_by(
            PCODCheck.created_at.desc()
        ).limit(5).all()
        
        recent_combined = CombinedCheck.query.order_by(
            CombinedCheck.created_at.desc()
        ).limit(5).all()
        
        # Combine and sort recent activity
        recent_activity = []
        
        for check in recent_anemia:
            user = User.query.get(check.user_id)
            recent_activity.append({
                'id': check.id,
                'type': 'anemia',
                'userId': check.user_id,
                'userName': user.full_name if user else 'Unknown',
                'result': check.result,
                'timestamp': _iso(check.created_at),
                'verified': check.blockchain_verified or False
            })
        
        for check in recent_pcod:
            user = User.query.get(check.user_id)
            recent_activity.append({
                'id': check.id,
                'type': 'pcod',
                'userId': check.user_id,
                'userName': user.full_name if user else 'Unknown',
                'result': check.result,
                'timestamp': _iso(check.created_at),
                'verified': check.blockchain_verified or False
            })
        
        for check in recent_combined:
            user = User.query.get(check.user_id)
            recent_activity.append({
                'id': check.id,
                'type': 'combined',
                'userId': check.user_id,
                'userName': user.full_name if user else 'Unknown',
                'result': check.overall_risk,
                'timestamp': _iso(check.created_at),
                'verified': check.blockchain_verified or False
            })
        
        # Sort by timestamp
        recent_activity.sort(key=lambda x: x['timestamp'], reverse=True)
        recent_activity = recent_activity[:10]  # Top 10
        
        # Cluster statistics (based on risk levels)
        cluster_stats = {
            'anemiaHighRisk': AnemiaCheck.query.filter(
                AnemiaCheck.risk_level == 'High',
                AnemiaCheck.created_at >= date_filter
            ).count(),
            'anemiaMediumRisk': AnemiaCheck.query.filter(
                AnemiaCheck.risk_level == 'Moderate',
                AnemiaCheck.created_at >= date_filter
            ).count(),
            'anemiaLowRisk': AnemiaCheck.query.filter(
                AnemiaCheck.risk_level == 'Low',
                AnemiaCheck.created_at >= date_filter
            ).count(),
            'pcodHighRisk': PCODCheck.query.filter(
                PCODCheck.result.in_(['High', 'High Risk']),
                PCODCheck.created_at >= date_filter
            ).count(),
            'pcodMediumRisk': PCODCheck.query.filter(
                PCODCheck.result.in_(['Moderate', 'Medium Risk']),
                PCODCheck.created_at >= date_filter
            ).count(),
            'pcodLowRisk': PCODCheck.query.filter(
                PCODCheck.result.in_(['Low', 'Low Risk']),
                PCODCheck.created_at >= date_filter
            ).count()
        }
        
        print(f"✅ Dashboard data compiled successfully")
        
        return jsonify({
            'success': True,
            'totalUsers': total_users,
            'anemiaChecks': anemia_checks,
            'pcodChecks': pcod_checks,
            'combinedChecks': combined_checks,
            'blockchainRecords': blockchain_records,
            'recentActivity': recent_activity,
            'clusterStats': cluster_stats
        }), 200
        
    except Exception as e:
        print(f"❌ ERROR in get_dashboard: {str(e)}")
        print(f"📋 Traceback: {traceback.format_exc()}")
        return jsonify({
            'success': False,
            'message': f'Error loading dashboard: {str(e)}'
        }), 500


# ================= CLUSTERING DATA =================
@admin_bp.route("/clustering/anemia", methods=["GET"])
@token_required
@admin_required
def get_anemia_clusters(current_user):
    """Get anemia clustering data"""
    try:
        print(f"\n🔬 Anemia clustering data requested")
        
        period = request.args.get('period', 'all')
        date_filter = get_date_filter(period)
        
        # Get all anemia checks with clustering info
        checks = AnemiaCheck.query.filter(
            AnemiaCheck.created_at >= date_filter
        ).all()
        
        clusters = []
        for check in checks:
            user = User.query.get(check.user_id)
            clusters.append({
                'id': check.id,
                'userId': check.user_id,
                'userName': user.full_name if user else 'Unknown',
                'hemoglobin': check.hemoglobin,
                'result': check.result,
                'cluster': check.cluster_label if hasattr(check, 'cluster_label') else None,
                'timestamp': _iso(check.created_at),
                'verified': check.blockchain_verified or False
            })
        
        return jsonify({
            'success': True,
            'clusters': clusters,
            'total': len(clusters)
        }), 200
        
    except Exception as e:
        print(f"❌ ERROR in get_anemia_clusters: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@admin_bp.route("/clustering/pcod", methods=["GET"])
@token_required
@admin_required
def get_pcod_clusters(current_user):
    """Get PCOD clustering data"""
    try:
        print(f"\n🔬 PCOD clustering data requested")
        
        period = request.args.get('period', 'all')
        date_filter = get_date_filter(period)
        
        checks = PCODCheck.query.filter(
            PCODCheck.created_at >= date_filter
        ).all()
        
        clusters = []
        for check in checks:
            user = User.query.get(check.user_id)
            clusters.append({
                'id': check.id,
                'userId': check.user_id,
                'userName': user.full_name if user else 'Unknown',
                'result': check.result,
                'cluster': check.cluster_label if hasattr(check, 'cluster_label') else None,
                'timestamp': _iso(check.created_at),
                'verified': check.blockchain_verified or False
            })
        
        return jsonify({
            'success': True,
            'clusters': clusters,
            'total': len(clusters)
        }), 200
        
    except Exception as e:
        print(f"❌ ERROR in get_pcod_clusters: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@admin_bp.route("/clustering/combined", methods=["GET"])
@token_required
@admin_required
def get_combined_clusters(current_user):
    """Get combined clustering data"""
    try:
        print(f"\n🔬 Combined clustering data requested")
        
        period = request.args.get('period', 'all')
        date_filter = get_date_filter(period)
        
        checks = CombinedCheck.query.filter(
            CombinedCheck.created_at >= date_filter
        ).all()
        
        clusters = []
        for check in checks:
            user = User.query.get(check.user_id)
            clusters.append({
                'id': check.id,
                'userId': check.user_id,
                'userName': user.full_name if user else 'Unknown',
                'anemiaResult': check.anemia_risk_level,
                'pcodResult': check.pcod_risk_level,
                'combinedResult': check.overall_risk,
                'cluster': check.cluster_label if hasattr(check, 'cluster_label') else None,
                'timestamp': _iso(check.created_at),
                'verified': check.blockchain_verified or False
            })
        
        return jsonify({
            'success': True,
            'clusters': clusters,
            'total': len(clusters)
        }), 200
        
    except Exception as e:
        print(f"❌ ERROR in get_combined_clusters: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


# ================= BLOCKCHAIN RECORDS =================
@admin_bp.route("/blockchain/records", methods=["GET"])
@token_required
@admin_required
def get_blockchain_records(current_user):
    """Get all blockchain records"""
    try:
        print(f"\n⛓️  Blockchain records requested")
        
        record_type = request.args.get('type', 'all')
        
        records = []
        
        if record_type in ['all', 'anemia']:
            anemia_records = AnemiaCheck.query.filter(
                AnemiaCheck.blockchain_hash != None
            ).all()
            
            for check in anemia_records:
                user = User.query.get(check.user_id)
                records.append({
                    'id': check.id,
                    'type': 'anemia',
                    'userId': check.user_id,
                    'userName': user.full_name if user else 'Unknown',
                    'hash': check.blockchain_hash,
                    'verified': check.blockchain_verified or False,
                    'timestamp': _iso(check.created_at)
                })
        
        if record_type in ['all', 'pcod']:
            pcod_records = PCODCheck.query.filter(
                PCODCheck.blockchain_hash != None
            ).all()
            
            for check in pcod_records:
                user = User.query.get(check.user_id)
                records.append({
                    'id': check.id,
                    'type': 'pcod',
                    'userId': check.user_id,
                    'userName': user.full_name if user else 'Unknown',
                    'hash': check.blockchain_hash,
                    'verified': check.blockchain_verified or False,
                    'timestamp': _iso(check.created_at)
                })
        
        if record_type in ['all', 'combined']:
            combined_records = CombinedCheck.query.filter(
                CombinedCheck.blockchain_hash != None
            ).all()
            
            for check in combined_records:
                user = User.query.get(check.user_id)
                records.append({
                    'id': check.id,
                    'type': 'combined',
                    'userId': check.user_id,
                    'userName': user.full_name if user else 'Unknown',
                    'hash': check.blockchain_hash,
                    'verified': check.blockchain_verified or False,
                    'timestamp': _iso(check.created_at)
                })
        
        # Sort by timestamp
        records.sort(key=lambda x: x['timestamp'], reverse=True)
        
        return jsonify({
            'success': True,
            'records': records,
            'total': len(records)
        }), 200
        
    except Exception as e:
        print(f"❌ ERROR in get_blockchain_records: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


# ================= ANALYTICS =================
@admin_bp.route("/analytics/overview", methods=["GET"])
@token_required
@admin_required
def get_analytics_overview(current_user):
    """Get analytics overview with trends"""
    try:
        print(f"\n📈 Analytics overview requested")
        
        period = request.args.get('period', 'month')
        days = 30 if period == 'month' else 7 if period == 'week' else 1
        
        # Daily trends
        trends = []
        for i in range(days):
            date = datetime.now(timezone.utc) - timedelta(days=i)
            start_of_day = date.replace(hour=0, minute=0, second=0, microsecond=0)
            end_of_day = start_of_day + timedelta(days=1)
            
            anemia_count = AnemiaCheck.query.filter(
                and_(
                    AnemiaCheck.created_at >= start_of_day,
                    AnemiaCheck.created_at < end_of_day
                )
            ).count()
            
            pcod_count = PCODCheck.query.filter(
                and_(
                    PCODCheck.created_at >= start_of_day,
                    PCODCheck.created_at < end_of_day
                )
            ).count()
            
            trends.append({
                'date': start_of_day.strftime('%Y-%m-%d'),
                'anemiaChecks': anemia_count,
                'pcodChecks': pcod_count,
                'total': anemia_count + pcod_count
            })
        
        trends.reverse()  # Oldest to newest
        
        # Risk distribution
        risk_distribution = {
            'anemia': {
                'high': AnemiaCheck.query.filter(AnemiaCheck.risk_level == 'High').count(),
                'medium': AnemiaCheck.query.filter(AnemiaCheck.risk_level == 'Moderate').count(),
                'low': AnemiaCheck.query.filter(AnemiaCheck.risk_level == 'Low').count()
            },
            'pcod': {
                'high': PCODCheck.query.filter(PCODCheck.result.in_(['High', 'High Risk'])).count(),
                'medium': PCODCheck.query.filter(PCODCheck.result.in_(['Moderate', 'Medium Risk'])).count(),
                'low': PCODCheck.query.filter(PCODCheck.result.in_(['Low', 'Low Risk'])).count()
            }
        }
        
        return jsonify({
            'success': True,
            'trends': trends,
            'riskDistribution': risk_distribution
        }), 200
        
    except Exception as e:
        print(f"❌ ERROR in get_analytics_overview: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


# ================= TEST ENDPOINT =================
@admin_bp.route("/test", methods=["GET"])
def test_admin():
    """Test endpoint"""
    return jsonify({
        "status": "Admin routes working!",
        "timestamp": datetime.utcnow().isoformat()
    }), 200

# ================= HELPERS FOR LIVE DATA =================
def _iso(dt):
    """Timestamps are stored in UTC; SQLite drops the timezone, so add it back."""
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).isoformat()


def _screenings(period):
    since = get_date_filter(period)
    users = {u.id: u for u in User.query.all()}
    rows = []
    for kind, model in (("anemia", AnemiaCheck), ("pcod", PCODCheck), ("combined", CombinedCheck)):
        for c in model.query.filter(model.created_at >= since).all():
            user = users.get(c.user_id)
            if kind == "anemia":
                level, result, score = c.risk_level, c.result, c.confidence
            elif kind == "pcod":
                level, result, score = c.result, c.result, c.risk_score
            else:
                level = result = c.overall_risk
                score = None
            rows.append({
                "id": c.id, "type": kind, "userId": c.user_id,
                "userName": user.full_name if user else "Unknown",
                "rollNo": user.roll_no if user else "",
                "age": c.age, "result": result, "level": level, "score": score,
                "hemoglobin": getattr(c, "hemoglobin", None), "bmi": getattr(c, "bmi", None),
                "anemiaLevel": getattr(c, "anemia_risk_level", None) if kind == "combined" else (level if kind == "anemia" else None),
                "pcodLevel": getattr(c, "pcod_risk_level", None) if kind == "combined" else (level if kind == "pcod" else None),
                "timestamp": _iso(c.created_at),
            })
    rows.sort(key=lambda r: r["timestamp"], reverse=True)
    return rows


def _safe(value):
    """Stop spreadsheet programs from running user text as a formula."""
    text = "" if value is None else str(value)
    return "'" + text if text[:1] in ("=", "+", "-", "@") else text


@admin_bp.route("/live", methods=["GET"])
@token_required
@admin_required
def live(current_user):
    rows = _screenings(request.args.get("period", "week"))
    latest = {}  # user -> most recent anaemia and PCOD level
    ages = {}
    for r in rows:  # newest first
        state = latest.setdefault(r["userId"], {})
        for key in ("anemiaLevel", "pcodLevel"):
            if r[key]:
                state.setdefault(key, r[key])
        if r["score"] is not None:
            ages.setdefault(r["age"], []).append(r["score"])
    counts = {"Normal": 0, "Anemia": 0, "PCOD": 0, "Anemia + PCOD": 0}
    for state in latest.values():
        a = state.get("anemiaLevel") in ("Moderate", "High")
        p = state.get("pcodLevel") in ("Moderate", "High")
        counts["Anemia + PCOD" if a and p else "Anemia" if a else "PCOD" if p else "Normal"] += 1
    return jsonify({
        "activity": rows[:50],
        "alerts": [r for r in rows if r["level"] == "High"],
        "distribution": [{"name": k, "value": v} for k, v in counts.items()],
        "ageRisk": [{"age": age, "risk": round(sum(v) / len(v), 1)} for age, v in sorted(ages.items())],
    })


@admin_bp.route("/export", methods=["GET"])
@token_required
@admin_required
def export_csv(current_user):
    period = request.args.get("period", "week")
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["Type", "Name", "Roll No", "Age", "Haemoglobin", "BMI", "Score", "Risk Level", "Result", "Date (UTC)"])
    for r in _screenings(period):
        writer.writerow([_safe(r[k]) for k in ("type", "userName", "rollNo", "age", "hemoglobin", "bmi", "score", "level", "result", "timestamp")])
    return Response(
        "\ufeff" + out.getvalue(), mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=screenings.csv"},
    )


@admin_bp.route("/bulk", methods=["POST"])
@token_required
@admin_required
def bulk(current_user):
    """Screen every row of an uploaded CSV. Results are not saved to the database."""
    upload = request.files.get("file")
    if not upload:
        return jsonify({"success": False, "error": "No file uploaded"}), 400
    try:
        reader = csv.DictReader(io.StringIO(upload.read().decode("utf-8-sig")))
        records = [{(k or "").strip().lower(): (v or "").strip() for k, v in row.items() if k} for row in reader]
    except (UnicodeDecodeError, csv.Error):
        return jsonify({"success": False, "error": "Save the file as CSV (UTF-8) and try again"}), 400
    if not records or not {"age", "hemoglobin"} <= set(records[0]):
        return jsonify({"success": False, "error": "The CSV needs 'age' and 'hemoglobin' columns"}), 400
    results = []
    for number, row in enumerate(records[:5000], start=2):
        try:
            age, hb = int(float(row["age"])), float(row["hemoglobin"])
            if not (0 < age < 120 and 2 <= hb <= 25):
                raise ValueError
            height, weight = float(row.get("height") or 0), float(row.get("weight") or 0)
            bmi = float(row.get("bmi") or 0) or (round(weight / (height / 100) ** 2, 1) if height and weight else 0)
            anaemia = AnaemiaAnalyzer({"age": age, "hemoglobin": hb, "bmi": bmi or 22, "height": height, "weight": weight})
            anaemia.calculate_total_score()
            pcod_level = ""
            if row.get("cycle_length"):
                pcod = PCODAnalyzer({
                    "age": age, "height": height, "weight": weight, "bmi": bmi or 22,
                    "cycle_length": int(float(row["cycle_length"])),
                    "bleeding_days": int(float(row.get("bleeding_days") or 5)),
                    "cycle_regularity": row.get("cycle_regularity") or "regular",
                    "symptoms": {},
                })
                pcod.analyze()
                pcod_level = pcod.risk_level()
            results.append({"row": number, "name": row.get("name", ""), "age": age, "hemoglobin": hb,
                            "anaemia": anaemia.get_hemoglobin_reference(),
                            "anaemiaRisk": anaemia.get_risk_classification(), "pcodRisk": pcod_level})
        except (ValueError, ZeroDivisionError):
            results.append({"row": number, "name": row.get("name", ""), "error": "Missing or invalid values"})
    return jsonify({"success": True, "results": results, "skipped": max(0, len(records) - 5000)})
