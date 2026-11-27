import { useState } from "react";
import "./LearningCard.css";

type LearningCardProps = {
  title: string;
  day: number;
  status: "Completed" | "In Progress";
  onToggleStatus: () => void;
  onDelete: () => void;
};

export function LearningCard({
  title,
  day,
  status,
  onToggleStatus,
  onDelete,
}: LearningCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const isCompleted = status === "Completed";

  function toggleDetails() {
    setShowDetails((previous) => !previous);
  }

  return (
    <section className="learning-card">
      <h2>{title}</h2>

      <p>Day: {day}</p>

      <p>
        Status:{" "}
        <span className={isCompleted ? "status-completed" : "status-progress"}>
          {status}
        </span>
      </p>

      {!isCompleted && <p>Keep practicing this topic!</p>}

      <button type="button" onClick={toggleDetails}>
        {showDetails ? "Hide Details" : "Show Details"}
      </button>

      <button type="button" onClick={onToggleStatus} className="status-toggle">
        {isCompleted ? "Mark In Progress" : "Mark Completed"}
      </button>

      <button
        type="button"
        className="delete-button"
        onClick={onDelete}
        aria-label={`Delete ${title}`}
      >
        Delete Topic
      </button>

      {showDetails && (
        <div className="learning-details">
          <p>Topic: {title}</p>
          <p>Learning Day: {day}</p>
          <p>Current Status: {status}</p>
        </div>
      )}
    </section>
  );
}
