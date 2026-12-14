package store

import (
	"context"
	"errors"
	"os"
	"sync"
	"testing"
	"time"

	"task-board-api/models"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

func testCollection(t *testing.T) {
	t.Helper()

	uri := os.Getenv("TASK_BOARD_TEST_MONGODB_URI")
	if uri == "" {
		t.Skip("TASK_BOARD_TEST_MONGODB_URI is not set")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongo.Connect(options.Client().ApplyURI(uri))
	if err != nil {
		t.Fatalf("connect to test MongoDB: %v", err)
	}
	if err := client.Ping(ctx, nil); err != nil {
		_ = client.Disconnect(context.Background())
		t.Fatalf("ping test MongoDB: %v", err)
	}

	database := client.Database("task_board_test_" + bson.NewObjectID().Hex())
	previousCollection := collection
	collection = database.Collection("tasks")
	t.Cleanup(func() {
		collection = previousCollection
		cleanupCtx, cleanupCancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cleanupCancel()
		if err := database.Drop(cleanupCtx); err != nil {
			t.Errorf("drop test database: %v", err)
		}
		if err := client.Disconnect(cleanupCtx); err != nil {
			t.Errorf("disconnect test MongoDB: %v", err)
		}
	})
}

func disconnectedTestCollection(t *testing.T) {
	t.Helper()

	client, err := mongo.Connect(options.Client().ApplyURI("mongodb://localhost:27017"))
	if err != nil {
		t.Fatalf("create disconnected MongoDB client: %v", err)
	}
	if err := client.Disconnect(context.Background()); err != nil {
		t.Fatalf("disconnect MongoDB client: %v", err)
	}

	previousCollection := collection
	collection = client.Database("task_board_test").Collection("tasks")
	t.Cleanup(func() { collection = previousCollection })
}

func TestGetTasksReturnsEmptySlice(t *testing.T) {
	testCollection(t)

	tasks, err := GetTasks()
	if err != nil {
		t.Fatalf("GetTasks() error = %v, want nil", err)
	}
	if tasks == nil {
		t.Fatal("GetTasks() = nil, want an empty slice")
	}
	if len(tasks) != 0 {
		t.Fatalf("GetTasks() returned %d tasks, want 0", len(tasks))
	}
}

func TestGetTasksDatabaseError(t *testing.T) {
	disconnectedTestCollection(t)

	if _, err := GetTasks(); err == nil {
		t.Fatal("GetTasks() error = nil, want database error")
	}
}

func TestAddTaskUsesDefaults(t *testing.T) {
	testCollection(t)

	created, err := AddTask(models.Task{Title: "new task"})
	if err != nil {
		t.Fatalf("AddTask() error = %v, want nil", err)
	}
	if created.ID.IsZero() {
		t.Fatal("AddTask() returned a zero ID")
	}
	if created.Status != "planned" {
		t.Errorf("AddTask() status = %q, want planned", created.Status)
	}
	if created.Priority != "low" {
		t.Errorf("AddTask() priority = %q, want low", created.Priority)
	}
}

func TestAddTaskDatabaseError(t *testing.T) {
	disconnectedTestCollection(t)

	if _, err := AddTask(models.Task{Title: "task"}); err == nil {
		t.Fatal("AddTask() error = nil, want database error")
	}
}

func TestUpdateTaskMissingDocument(t *testing.T) {
	testCollection(t)

	id := bson.NewObjectID().Hex()
	title := "missing task"
	_, err := UpdateTask(id, models.TaskUpdate{Title: &title})
	if !errors.Is(err, mongo.ErrNoDocuments) {
		t.Fatalf("UpdateTask() error = %v, want %v", err, mongo.ErrNoDocuments)
	}
	_, err = UpdateTask(bson.NewObjectID().Hex(), models.TaskUpdate{})
	if !errors.Is(err, mongo.ErrNoDocuments) {
		t.Fatalf("UpdateTask() with empty update error = %v, want %v", err, mongo.ErrNoDocuments)
	}
}

func TestUpdateTaskExistingUnchangedDocument(t *testing.T) {
	testCollection(t)

	task := models.Task{
		Title:     "existing task",
		Desc:      "same values",
		Status:    "planned",
		Priority:  "low",
		Completed: false,
	}
	inserted, err := collection.InsertOne(context.Background(), task)
	if err != nil {
		t.Fatalf("insert test task: %v", err)
	}
	id := inserted.InsertedID.(bson.ObjectID)

	title, desc, status, priority, completed := task.Title, task.Desc, task.Status, task.Priority, task.Completed
	updated, err := UpdateTask(id.Hex(), models.TaskUpdate{
		Title:     &title,
		Desc:      &desc,
		Status:    &status,
		Priority:  &priority,
		Completed: &completed,
	})
	if err != nil {
		t.Fatalf("UpdateTask() error = %v, want nil for an unchanged existing document", err)
	}
	if updated.ID != id {
		t.Fatalf("UpdateTask() ID = %v, want %v", updated.ID, id)
	}
}

func TestUpdateTaskOnlyChangesProvidedFields(t *testing.T) {
	testCollection(t)

	original := models.Task{
		Title:     "existing title",
		Desc:      "old description",
		Status:    "planned",
		Priority:  "low",
		Completed: true,
	}
	inserted, err := collection.InsertOne(context.Background(), original)
	if err != nil {
		t.Fatalf("insert test task: %v", err)
	}
	id := inserted.InsertedID.(bson.ObjectID)

	newTitle := "updated title"
	updated, err := UpdateTask(id.Hex(), models.TaskUpdate{Title: &newTitle})
	if err != nil {
		t.Fatalf("UpdateTask() error = %v, want nil", err)
	}
	if updated.ID != id {
		t.Errorf("UpdateTask() ID = %v, want URL ID %v", updated.ID, id)
	}
	if updated.Title != newTitle {
		t.Errorf("updated title = %q, want %q", updated.Title, newTitle)
	}
	if updated.Desc != original.Desc || updated.Status != original.Status || updated.Priority != original.Priority || updated.Completed != original.Completed {
		t.Errorf("partial update changed omitted fields: got %+v, want original values %+v", updated, original)
	}

	var stored models.Task
	if err := collection.FindOne(context.Background(), bson.M{"_id": id}).Decode(&stored); err != nil {
		t.Fatalf("read updated task: %v", err)
	}
	if stored.ID != id {
		t.Errorf("stored task ID = %v, want URL ID %v", stored.ID, id)
	}
	if stored.Title != newTitle || stored.Desc != original.Desc || stored.Status != original.Status || stored.Priority != original.Priority || stored.Completed != original.Completed {
		t.Errorf("stored task = %+v, want updated title and retained omitted fields", stored)
	}
}

func TestUpdateTaskPersistsExplicitZeroValues(t *testing.T) {
	testCollection(t)

	inserted, err := collection.InsertOne(context.Background(), models.Task{
		Title: "existing title", Desc: "old description", Status: "planned", Priority: "high", Completed: true,
	})
	if err != nil {
		t.Fatalf("insert test task: %v", err)
	}
	id := inserted.InsertedID.(bson.ObjectID)
	empty := ""
	completed := false

	updated, err := UpdateTask(id.Hex(), models.TaskUpdate{
		Title: &empty, Desc: &empty, Status: &empty, Priority: &empty, Completed: &completed,
	})
	if err != nil {
		t.Fatalf("UpdateTask() error = %v, want nil", err)
	}
	if updated.Title != "" || updated.Desc != "" || updated.Status != "" || updated.Priority != "" || updated.Completed {
		t.Errorf("UpdateTask() = %+v, want explicit empty strings and false", updated)
	}
}

func TestUpdateTaskEmptyUpdateReturnsExistingDocument(t *testing.T) {
	testCollection(t)

	inserted, err := collection.InsertOne(context.Background(), models.Task{Title: "unchanged task", Status: "planned", Priority: "low"})
	if err != nil {
		t.Fatalf("insert test task: %v", err)
	}
	id := inserted.InsertedID.(bson.ObjectID)

	updated, err := UpdateTask(id.Hex(), models.TaskUpdate{})
	if err != nil {
		t.Fatalf("UpdateTask() error = %v, want nil for existing task with empty update", err)
	}
	if updated.ID != id || updated.Title != "unchanged task" {
		t.Errorf("UpdateTask() = %+v, want existing document with ID %v", updated, id)
	}
}

func TestUpdateTaskInvalidID(t *testing.T) {
	_, err := UpdateTask("not-an-object-id", models.TaskUpdate{})
	if !errors.Is(err, ErrInvalidTaskID) {
		t.Fatalf("UpdateTask() error = %v, want %v", err, ErrInvalidTaskID)
	}
}

func TestUpdateTaskDatabaseError(t *testing.T) {
	disconnectedTestCollection(t)

	title := "task"
	_, err := UpdateTask(bson.NewObjectID().Hex(), models.TaskUpdate{Title: &title})
	if err == nil {
		t.Fatal("UpdateTask() error = nil, want database update error")
	}
	if errors.Is(err, mongo.ErrNoDocuments) {
		t.Fatalf("UpdateTask() error = %v, want database update error", err)
	}
}

func TestToggleTaskComplete(t *testing.T) {
	testCollection(t)

	for _, initial := range []bool{false, true} {
		inserted, err := collection.InsertOne(context.Background(), models.Task{Title: "toggle", Completed: initial})
		if err != nil {
			t.Fatalf("insert test task: %v", err)
		}
		id := inserted.InsertedID.(bson.ObjectID)

		for _, want := range []bool{!initial, initial} {
			updated, err := ToggleTaskComplete(id.Hex())
			if err != nil {
				t.Fatalf("ToggleTaskComplete() error = %v, want nil", err)
			}
			if updated.Completed != want {
				t.Errorf("ToggleTaskComplete() completed = %v, want %v", updated.Completed, want)
			}
		}
	}

	inserted, err := collection.InsertOne(context.Background(), bson.M{"title": "missing completion field"})
	if err != nil {
		t.Fatalf("insert task without completion field: %v", err)
	}
	updated, err := ToggleTaskComplete(inserted.InsertedID.(bson.ObjectID).Hex())
	if err != nil {
		t.Fatalf("ToggleTaskComplete() for missing completion field: %v", err)
	}
	if !updated.Completed {
		t.Errorf("ToggleTaskComplete() completed = false, want true when field is absent")
	}
}

func TestToggleTaskCompleteConcurrentUpdatesAreAtomic(t *testing.T) {
	testCollection(t)

	inserted, err := collection.InsertOne(context.Background(), models.Task{Title: "concurrent toggle", Completed: false})
	if err != nil {
		t.Fatalf("insert test task: %v", err)
	}
	id := inserted.InsertedID.(bson.ObjectID)

	const toggleCount = 10
	start := make(chan struct{})
	errs := make(chan error, toggleCount)
	var waitGroup sync.WaitGroup
	waitGroup.Add(toggleCount)
	for range toggleCount {
		go func() {
			defer waitGroup.Done()
			<-start
			_, err := ToggleTaskComplete(id.Hex())
			errs <- err
		}()
	}
	close(start)
	waitGroup.Wait()
	close(errs)
	for err := range errs {
		if err != nil {
			t.Errorf("ToggleTaskComplete() error = %v, want nil", err)
		}
	}

	var stored models.Task
	if err := collection.FindOne(context.Background(), bson.M{"_id": id}).Decode(&stored); err != nil {
		t.Fatalf("read concurrently toggled task: %v", err)
	}
	if stored.Completed {
		t.Errorf("completed after %d toggles = true, want false", toggleCount)
	}
}

func TestToggleTaskCompleteMissingDocument(t *testing.T) {
	testCollection(t)

	_, err := ToggleTaskComplete(bson.NewObjectID().Hex())
	if !errors.Is(err, mongo.ErrNoDocuments) {
		t.Fatalf("ToggleTaskComplete() error = %v, want %v", err, mongo.ErrNoDocuments)
	}
}

func TestToggleTaskCompleteInvalidID(t *testing.T) {
	if _, err := ToggleTaskComplete("not-an-object-id"); !errors.Is(err, ErrInvalidTaskID) {
		t.Fatalf("ToggleTaskComplete() error = %v, want %v", err, ErrInvalidTaskID)
	}
}

func TestToggleTaskCompleteDatabaseError(t *testing.T) {
	disconnectedTestCollection(t)

	_, err := ToggleTaskComplete(bson.NewObjectID().Hex())
	if err == nil {
		t.Fatal("ToggleTaskComplete() error = nil, want database error")
	}
	if errors.Is(err, mongo.ErrNoDocuments) {
		t.Fatalf("ToggleTaskComplete() error = %v, want database error", err)
	}
}

func TestDeleteTaskMissingDocument(t *testing.T) {
	testCollection(t)

	err := DeleteTask(bson.NewObjectID().Hex())
	if !errors.Is(err, mongo.ErrNoDocuments) {
		t.Fatalf("DeleteTask() error = %v, want %v", err, mongo.ErrNoDocuments)
	}
}

func TestDeleteTaskInvalidID(t *testing.T) {
	if err := DeleteTask("not-an-object-id"); !errors.Is(err, ErrInvalidTaskID) {
		t.Fatalf("DeleteTask() error = %v, want %v", err, ErrInvalidTaskID)
	}
}

func TestDeleteTaskDatabaseError(t *testing.T) {
	disconnectedTestCollection(t)

	err := DeleteTask(bson.NewObjectID().Hex())
	if err == nil {
		t.Fatal("DeleteTask() error = nil, want database error")
	}
	if errors.Is(err, mongo.ErrNoDocuments) {
		t.Fatalf("DeleteTask() error = %v, want database error", err)
	}
}
