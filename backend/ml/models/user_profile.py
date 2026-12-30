from datetime import datetime, timezone

from extensions import db


class UserProfile(db.Model):
    __tablename__ = "user_profiles"

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )
    name = db.Column(db.String(120), nullable=True)
    age = db.Column(db.Integer, nullable=True)
    height = db.Column(db.String(50), nullable=True)
    weight = db.Column(db.String(50), nullable=True)
    college = db.Column(db.String(200), nullable=True)
    district = db.Column(db.String(120), nullable=True)
    phone = db.Column(db.String(30), nullable=True)
    profile_photo = db.Column(db.String(255), nullable=True)
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self):
        return {
            "user_id": self.user_id,
            "name": self.name or "",
            "age": self.age,
            "height": self.height or "",
            "weight": self.weight or "",
            "college": self.college or "",
            "district": self.district or "",
            "phone": self.phone or "",
            "profile_photo": self.profile_photo,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
