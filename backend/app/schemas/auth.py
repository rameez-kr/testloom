from pydantic import BaseModel, EmailStr, Field


class RegisterIn(BaseModel):
    org_name: str = Field(min_length=2, max_length=255)
    name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    password: str = Field(min_length=3, max_length=256)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)


class AuthUserOut(BaseModel):
    id: str
    email: str
    name: str

    model_config = {"from_attributes": True}


class OrgOut(BaseModel):
    id: str
    name: str
    slug: str

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: AuthUserOut
    organization: OrgOut
