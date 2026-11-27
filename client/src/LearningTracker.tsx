import { useEffect, useState, type FormEvent } from "react";
import { LearningCard } from "./components/LearningCard/LearningCard";
import "./App.css";

type LearningTopic = {
  id: number;
  title: string;
  day: number;
  status: "Completed" | "In Progress";
};

function isLearningTopic(value: unknown): value is LearningTopic {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const topic = value as Record<string, unknown>;

  return (
    typeof topic.id === "number" &&
    typeof topic.title === "string" &&
    typeof topic.day === "number" &&
    (topic.status === "Completed" || topic.status === "In Progress")
  );
}

const initialTopics: LearningTopic[] = [
  {
    id: 1,
    title: "JSX Basics",
    day: 2,
    status: "Completed",
  },
  {
    id: 2,
    title: "Functional Components",
    day: 2,
    status: "Completed",
  },
  {
    id: 3,
    title: "React Props",
    day: 2,
    status: "Completed",
  },
  {
    id: 4,
    title: "Rendering Lists",
    day: 2,
    status: "Completed",
  },
  {
    id: 5,
    title: "React Keys",
    day: 2,
    status: "In Progress",
  },
];

const STORAGE_KEY = "akanksha-portfolio-learning-topics";

function LearningTracker() {
  const [learningTopics, setLearningTopics] = useState<LearningTopic[]>(() => {
    try {
      const savedTopics = localStorage.getItem(STORAGE_KEY);

      if (savedTopics === null) {
        return initialTopics;
      }

      const parsed: unknown = JSON.parse(savedTopics);

      if (Array.isArray(parsed) && parsed.every(isLearningTopic)) {
        return parsed;
      }

      return initialTopics;
    } catch (error) {
      console.error("Failed to load saved topics:", error);
      return initialTopics;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(learningTopics));
    } catch (error) {
      console.error("Failed to save learning topics:", error);
    }
  }, [learningTopics]);

  const [newTopicTitle, setNewTopicTitle] = useState("");
  const totalTopics = learningTopics.length;

  const completedTopics = learningTopics.filter(
    (topic) => topic.status === "Completed",
  ).length;

  const progressPercentage =
    totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

  function handleDeleteTopic(id: number) {
    setLearningTopics((previousTopics) =>
      previousTopics.filter((topic) => topic.id !== id),
    );
  }

  function handleAddTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newTopicTitle.trim();

    if (!title) {
      return;
    }

    setLearningTopics((previousTopics) => {
      const nextId =
        previousTopics.reduce((maxId, topic) => Math.max(maxId, topic.id), 0) +
        1;

      const newTopic: LearningTopic = {
        id: nextId,
        title,
        day: 2,
        status: "In Progress",
      };

      return [...previousTopics, newTopic];
    });

    setNewTopicTitle("");
  }

  function toggleTopicStatus(id: number) {
    setLearningTopics((previousTopics) =>
      previousTopics.map((topic) => {
        if (topic.id !== id) {
          return topic;
        }

        const newStatus: LearningTopic["status"] =
          topic.status === "Completed" ? "In Progress" : "Completed";

        return {
          ...topic,
          status: newStatus,
        };
      }),
    );
  }

  return (
    <main className="app">
      <h1>Akanksha Gupta Portfolio</h1>

      <h2>React Learning Topics</h2>

      <section className="progress-section">
        <h3>Learning Progress</h3>

        <p>Total Topics: {totalTopics}</p>

        <p>Completed Topics: {completedTopics}</p>

        <p>Progress: {progressPercentage}%</p>

        <progress
          value={completedTopics}
          max={totalTopics || 1}
          aria-label="Learning topics completed"
        />
      </section>

      <form onSubmit={handleAddTopic} className="topic-form">
        <label htmlFor="new-topic-title">Add New Learning Topic</label>

        <input
          id="new-topic-title"
          type="text"
          placeholder="Enter a topic name"
          value={newTopicTitle}
          onChange={(event) => setNewTopicTitle(event.target.value)}
        />

        <button type="submit" disabled={!newTopicTitle.trim()}>
          Add Topic
        </button>
      </form>

      {learningTopics.length === 0 && (
        <p role="status">No learning topics available. Add your first topic!</p>
      )}

      {learningTopics.map((topic) => (
        <LearningCard
          key={topic.id}
          title={topic.title}
          day={topic.day}
          status={topic.status}
          onToggleStatus={() => toggleTopicStatus(topic.id)}
          onDelete={() => handleDeleteTopic(topic.id)}
        />
      ))}
    </main>
  );
}

export default LearningTracker;
