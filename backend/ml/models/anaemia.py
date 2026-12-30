from datetime import datetime, timezone

from extensions import db


class AnaemiaCheck(db.Model):
    __tablename__ = "anaemia_checks"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    age = db.Column(db.Integer, nullable=False)
    gender = db.Column(db.String(20), nullable=False, default="female")
    hemoglobin = db.Column(db.Float, nullable=False)
    mch = db.Column(db.Float, nullable=True)
    mchc = db.Column(db.Float, nullable=True)
    mcv = db.Column(db.Float, nullable=True)
    result = db.Column(db.String(100), nullable=True)
    confidence = db.Column(db.Float, nullable=True)
    risk_level = db.Column(db.String(20), nullable=True)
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
            "gender": self.gender,
            "hemoglobin": self.hemoglobin,
            "mch": self.mch,
            "mchc": self.mchc,
            "mcv": self.mcv,
            "result": self.result,
            "confidence": self.confidence,
            "risk_level": self.risk_level,
            "cluster_label": self.cluster_label,
            "blockchain_hash": self.blockchain_hash,
            "blockchain_verified": self.blockchain_verified,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
