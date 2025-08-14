package services

import (
	"ecommce-backend/internal/repository"
	"ecommce-backend/internal/services/utils"
	"strings"
)

type UserService struct {
	UserRepository repository.UserRepository
}

func NewUserService(repo repository.UserRepository, jwtService *utils.JWTService) *UserService {
	return &UserService{
		Userrepo:   repo,
		JwtService: jwtService,
	}
}

// user login
func (service *UserService) Login(ctx context, loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}) (string, error) {
	if strings.TrimSpace(loginRequest.Email) == "" || strings.TrimSpace(loginRequest.Password) == "" {
		return "", ErrInvalidCredentials
	}

	user, err := service.UserRepository.UserLogin(loginRequest.Email, loginRequest.Password)
	if err != nil {
		return "", ErrInvalidCredentials
	}

	token, err := utils.JwtService.GenerateToken(user.ID)
	if err != nil {
		return "", ErrInternalServer
	}

	return token, nil
}

// add user
func (s *UserService) UserRegister(ctx context, AddUser struct {
	name         string `json:"name"`
	email        string `json:"email"`
	password     string `json:"password"`
	role         string `json:"role"`
	businessname string `json:"businessname"`
	phone        string `json:"phone"`
	address      string `json:"address"`
	ProfileImage string `json:"profileimage"`
}) (string, error) {
	if strings.TrimSpace(AddUser.name) == "" ||
		strings.TrimSpace(AddUser.email) == "" ||
		strings.TrimSpace(AddUser.password) == "" ||
		strings.TrimSpace(AddUser.role) == "" ||
		strings.TrimSpace(AddUser.businessname) == "" ||
		strings.TrimSpace(AddUser.phone) == "" ||
		strings.TrimSpace(AddUser.address) == "" ||
		strings.TrimSpace(AddUser.ProfileImage) == "" {
		return "", ErrInvalidCredentials
	}

	AddUser.password = bcrypt.hashPassword(AddUser.password)

	user, err := s.UserRepository.UserRegister(
		AddUser.name,
		AddUser.email,
		AddUser.password,
		AddUser.role,
		AddUser.businessname,
		AddUser.phone,
		AddUser.address,
		AddUser.ProfileImage)
	if err != nil {
		return "", ErrInternalServer
	} else {
		return true, nil
	}

}
