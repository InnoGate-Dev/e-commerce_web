package domain

type Category struct {
	ID   int    `json:"id" db:"id"`
	Name string `json:"name" db:"name" validate:"required"`
}

type CreateCategoryRequest struct {
	Name string `json:"name" validate:"required,min=2,max=100"`
}

type UpdateCategoryRequest struct {
	Name *string `json:"name,omitempty" validate:"omitempty,min=2,max=100"`
}
