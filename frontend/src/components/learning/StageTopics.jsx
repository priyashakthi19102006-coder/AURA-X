export default function StageTopics({ topics }) {
  return (
    <ul className="list-disc pl-6 space-y-2">
      {topics.map((topic, index) => (
        <li key={index}>{topic}</li>
      ))}
    </ul>
  );
}
