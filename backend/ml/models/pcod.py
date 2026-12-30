from datetime import datetime, timezone

from extensions import db


class PCODCheck(db.Model):
    __tablename__ = "pcod_checks"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    age = db.Column(db.Integer, nullable=False)
    bmi = db.Column(db.Float, nullable=True)
    cycle_regularity = db.Column(db.String(50), nullable=True)
    cycle_length = db.Column(db.Integer, nullable=True)
    bleeding_days = db.Column(db.Integer, nullable=True)
    risk_score = db.Column(db.Float, nullable=True)
    result = db.Column(db.String(100), nullable=True)
    cluster_label = db.Column(db.Integer, nullable=True)
    blockchain_hash = db.Column(db.String(255), nullable=True)
    blockchain_verified = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "age": self.age,
            "bmi": self.bmi,
            "cycle_regularity": self.cycle_regularity,
            "cycle_length": self.cycle_length,
            "bleeding_days": self.bleeding_days,
            "risk_score": self.risk_score,
            "result": self.result,
            "cluster_label": self.cluster_label,
            "blockchain_hash": self.blockchain_hash,
            "blockchain_verified": self.blockchain_verified,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
