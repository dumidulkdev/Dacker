from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    force_change: bool


class ChangePasswordRequest(BaseModel):
    new_password: str = Field(min_length=6)
    confirm_password: str = Field(min_length=6)


class MessageResponse(BaseModel):
    message: str
