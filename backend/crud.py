from sqlalchemy.orm import Session
from sqlalchemy import and_
from models import Model, User, ChatMessage
from schemas import ModelCreate, ModelUpdate, UserCreate, UserUpdate
from typing import List, Optional

# Model CRUD operations
def get_model(db: Session, model_id: int) -> Optional[Model]:
    return db.query(Model).filter(Model.id == model_id).first()

def get_models(db: Session, skip: int = 0, limit: int = 100) -> List[Model]:
    return db.query(Model).offset(skip).limit(limit).all()

def create_model(db: Session, model: ModelCreate) -> Model:
    db_model = Model(
        name=model.name,
        type=model.type,
        description=model.description,
        api_key=model.api_key,
        is_enabled=False
    )
    db.add(db_model)
    db.commit()
    db.refresh(db_model)
    return db_model

def update_model(db: Session, model_id: int, model_update: ModelUpdate) -> Optional[Model]:
    db_model = get_model(db, model_id)
    if not db_model:
        return None
    
    update_data = model_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_model, field, value)
    
    db.commit()
    db.refresh(db_model)
    return db_model

def delete_model(db: Session, model_id: int) -> bool:
    db_model = get_model(db, model_id)
    if not db_model:
        return False
    
    db.delete(db_model)
    db.commit()
    return True

def get_model_by_name(db: Session, name: str) -> Optional[Model]:
    return db.query(Model).filter(Model.name == name).first()

# User CRUD operations
def get_user(db: Session, user_id: int) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[User]:
    return db.query(User).offset(skip).limit(limit).all()

def create_user(db: Session, user: UserCreate) -> User:
    # In production, hash the password here
    db_user = User(
        email=user.email,
        name=user.name,
        hashed_password=user.password  # Should be hashed in production
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: int, user_update: UserUpdate) -> Optional[User]:
    db_user = get_user(db, user_id)
    if not db_user:
        return None
    
    update_data = user_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_user, field, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user

# Chat message CRUD operations
def create_chat_message(db: Session, model_id: int, message: str, response: str, user_id: Optional[int] = None) -> ChatMessage:
    db_message = ChatMessage(
        user_id=user_id,
        model_id=model_id,
        message=message,
        response=response
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message

def get_chat_messages(db: Session, user_id: Optional[int] = None, model_id: Optional[int] = None, skip: int = 0, limit: int = 100) -> List[ChatMessage]:
    query = db.query(ChatMessage)
    if user_id:
        query = query.filter(ChatMessage.user_id == user_id)
    if model_id:
        query = query.filter(ChatMessage.model_id == model_id)
    return query.order_by(ChatMessage.created_at.desc()).offset(skip).limit(limit).all()
