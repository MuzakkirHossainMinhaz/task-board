package models

import "go.mongodb.org/mongo-driver/v2/bson"

type Task struct {
	ID        bson.ObjectID `bson:"_id,omitempty" json:"id"`
	Title     string        `bson:"title,omitempty" json:"title,omitempty"`
	Desc      string        `bson:"desc" json:"desc"`
	Status    string        `bson:"status" json:"status"`
	Priority  string        `bson:"priority" json:"priority"`
	Completed bool          `bson:"completed" json:"completed"`
}

type TaskUpdate struct {
	Title     *string `json:"title"`
	Desc      *string `json:"desc"`
	Status    *string `json:"status"`
	Priority  *string `json:"priority"`
	Completed *bool   `json:"completed"`
}

type Tasks []Task
