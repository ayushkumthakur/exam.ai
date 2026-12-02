'use strict';

// Pure prioritisation for topic_stats rows scoped to the authenticated student and exam.
function buildWeaknessReport(rows = []) {
  const topics = (Array.isArray(rows) ? rows : [])
    .filter(row => Number(row.attempted) >= 3 && Number(row.correct) >= 0)
    .map(row => {
      const attempted = Number(row.attempted) || 0;
      const correct = Math.min(attempted, Number(row.correct) || 0);
      const accuracy = Math.round((correct / attempted) * 100);
      const wrongStreak = Math.max(0, Number(row.wrong_streak) || 0);
      const priority = Math.round((100 - accuracy) * 0.7 + Math.min(wrongStreak, 5) * 6);
      const severity = accuracy < 50 || wrongStreak >= 4 ? 'high' : 'focus';
      return {
        subject: String(row.subject || 'General'), topic: String(row.topic || 'Uncategorised'),
        attempted, correct, accuracy, wrongStreak, priority, severity,
        recommendation: accuracy < 50
          ? 'Relearn the basics, then solve 10 easy questions.'
          : wrongStreak >= 3
            ? 'Review recent mistakes, then retry a short practice set.'
            : 'Revise the key concept and practise 10 questions.'
      };
    })
    .filter(row => row.accuracy < 70 || row.wrongStreak >= 3)
    .sort((a, b) => b.priority - a.priority || a.accuracy - b.accuracy || a.topic.localeCompare(b.topic))
    .slice(0, 10);
  return { topics, totalTopics: topics.length, minimumAttempts: 3 };
}
module.exports = { buildWeaknessReport };
