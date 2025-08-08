package domain

type Category struct {
	ID   int
	Name string
}

type CreateCategory struct {
	Name string
}

type UpdateCategory struct {
	ID   int
	Name string
}

type DeleteCategory struct {
	ID int
}
