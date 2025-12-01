from pydantic import BaseModel, Field

# Схема данных, передаваемых в JWT
class TokenData(BaseModel):
    email: str | None = Field(None, description="Email пользователя (используется как subject)")
    user_id: int | None = Field(None, description="ID пользователя")
    role: int = Field(0, description="Роль пользователя (0: Клиент, 1: Сотрудник, 2: Администратор)")

# Схема токена, возвращаемого при успешной авторизации
class Token(BaseModel):
    access_token: str = Field(..., description="Токен доступа JWT")
    token_type: str = Field("bearer", description="Тип токена (обычно 'bearer')")
    
# Схема, которую вернет API при ошибке или невалидном токене
class TokenError(BaseModel):
    detail: str = Field(..., description="Описание ошибки")