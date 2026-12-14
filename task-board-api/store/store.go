package store

import (
	"context"
	"errors"
	"log"
	"os"
	"strings"
	"task-board-api/models"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

var collection *mongo.Collection

var ErrInvalidTaskID = errors.New("invalid task ID")

func Connect() error {
	mongoURI := strings.TrimSpace(os.Getenv("MONGODB_URI"))
	if mongoURI == "" {
		mongoURI = "mongodb://localhost:27017"
	}

	client, err := mongo.Connect(
		options.Client().ApplyURI(mongoURI),
	)
	if err != nil {
		return err
	}

	databaseName := strings.TrimSpace(os.Getenv("MONGODB_DATABASE"))
	if databaseName == "" {
		databaseName = "task-board"
	}

	collection = client.Database(databaseName).Collection("tasks")
	return nil
}

func GetTasks() (models.Tasks, error) {
	current, err := collection.Find(context.TODO(), bson.M{})

	if err != nil {
		return nil, err
	}
	defer func(current *mongo.Cursor, ctx context.Context) {
		err := current.Close(ctx)
		if err != nil {
			log.Println(err)
		}
	}(current, context.TODO())

	var tasks models.Tasks
	if err := current.All(context.TODO(), &tasks); err != nil {
		return nil, err
	}

	if tasks == nil {
		return models.Tasks{}, nil
	}

	return tasks, nil
}

func AddTask(task models.Task) (models.Task, error) {
	if task.Status == "" {
		task.Status = "planned"
	}

	if task.Priority == "" {
		task.Priority = "low"
	}

	task.ID = bson.NewObjectID()
	_, err := collection.InsertOne(context.TODO(), task)
	if err != nil {
		return models.Task{}, err
	}

	return task, nil
}

func UpdateTask(id string, task models.TaskUpdate) (models.Task, error) {
	objectId, err := bson.ObjectIDFromHex(id)

	if err != nil {
		return models.Task{}, errors.Join(ErrInvalidTaskID, err)
	}

	fields := bson.M{}
	if task.Title != nil {
		fields["title"] = *task.Title
	}
	if task.Desc != nil {
		fields["desc"] = *task.Desc
	}
	if task.Status != nil {
		fields["status"] = *task.Status
	}
	if task.Priority != nil {
		fields["priority"] = *task.Priority
	}
	if task.Completed != nil {
		fields["completed"] = *task.Completed
	}

	if len(fields) == 0 {
		var current models.Task
		if err := collection.FindOne(context.TODO(), bson.M{"_id": objectId}).Decode(&current); err != nil {
			return models.Task{}, err
		}
		return current, nil
	}

	var updated models.Task
	err = collection.FindOneAndUpdate(
		context.TODO(),
		bson.M{"_id": objectId},
		bson.M{"$set": fields},
		options.FindOneAndUpdate().SetReturnDocument(options.After),
	).Decode(&updated)

	if err != nil {
		return models.Task{}, err
	}

	return updated, nil
}

func ToggleTaskComplete(id string) (models.Task, error) {
	objectId, err := bson.ObjectIDFromHex(id)
	if err != nil {
		return models.Task{}, errors.Join(ErrInvalidTaskID, err)
	}

	update := bson.A{bson.M{"$set": bson.M{
		"completed": bson.M{"$not": bson.A{
			bson.M{"$ifNull": bson.A{"$completed", false}},
		}},
	}}}

	var updated models.Task
	err = collection.FindOneAndUpdate(
		context.TODO(),
		bson.M{"_id": objectId},
		update,
		options.FindOneAndUpdate().SetReturnDocument(options.After),
	).Decode(&updated)
	if err != nil {
		return models.Task{}, err
	}

	return updated, nil
}

func DeleteTask(id string) error {
	objectId, err := bson.ObjectIDFromHex(id)

	if err != nil {
		return errors.Join(ErrInvalidTaskID, err)
	}

	res, err := collection.DeleteOne(context.TODO(), bson.M{"_id": objectId})
	if err != nil {
		return err
	}

	if res.DeletedCount == 0 {
		return mongo.ErrNoDocuments
	}

	return nil
}
