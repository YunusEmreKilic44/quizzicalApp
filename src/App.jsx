import { useEffect, useState } from "react";
import "./App.css";
import Button from "./components/Button";
import axios from "axios";
import { shuffle } from "./utils/utils";
import he from "he";

function App() {
  const [page, setPage] = useState("start");
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [shuffledChoices, setShuffledChoices] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const getData = async () => {
      const res = await axios.get("https://opentdb.com/api.php?amount=10");
      const multipleQuestions = res.data.results.filter(
        (question) => question.type === "multiple"
      );
      setQuestions(multipleQuestions);

      // Şıkları bir kere shuffle et ve state'e kaydet
      const shuffled = {};
      multipleQuestions.forEach((question, index) => {
        const choices = [
          ...question.incorrect_answers,
          question.correct_answer,
        ];
        shuffled[index] = shuffle(choices);
      });
      setShuffledChoices(shuffled);
    };

    getData();
  }, []);

  const handleChangePage = (newPage) => {
    setPage(newPage);
  };

  const handleSelect = (questionIndex, choice) => {
    if (!showResults) {
      setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: choice }));
    }
  };

  const allQuestionsAnswered =
    questions.length > 0 &&
    Object.keys(selectedAnswers).length === questions.length;

  const handleCheckAnswers = () => {
    setShowResults(true);
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correct_answer) {
        correct++;
      }
    });
    return correct;
  };

  const getChoiceClassName = (qindex, choice, question) => {
    if (!showResults) {
      return selectedAnswers[qindex] === choice ? "selected" : "";
    }

    const isSelected = selectedAnswers[qindex] === choice;
    const isCorrect = choice === question.correct_answer;

    if (isCorrect) {
      return "correct";
    }
    if (isSelected && !isCorrect) {
      return "incorrect";
    }
    return "";
  };

  if (page === "start") {
    return (
      <div className="main-page">
        <h1>Quizzical</h1>
        <p>Get ready to answer the questions</p>
        <Button onClick={() => handleChangePage("quiz")} text="Start quiz" />
      </div>
    );
  }

  if (page === "quiz") {
    return (
      <div className="quiz-page">
        {questions.map((question, qindex) => {
          const choices = shuffledChoices[qindex] || [];

          return (
            <div className="question" key={qindex}>
              <h2>{he.decode(question.question)}</h2>
              <div className="choice-container">
                {choices.map((choice, index) => {
                  return (
                    <span
                      className={`choice ${getChoiceClassName(
                        qindex,
                        choice,
                        question
                      )}`}
                      onClick={() => handleSelect(qindex, choice)}
                      key={index}
                    >
                      {he.decode(choice)}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}

        {showResults ? (
          <div className="results">
            <p>
              Skorunuz: {calculateScore()} / {questions.length}
            </p>
            <Button onClick={() => window.location.reload()} text="Yeni Quiz" />
          </div>
        ) : (
          allQuestionsAnswered && (
            <div className="check-answers">
              <Button onClick={handleCheckAnswers} text="Cevapları Göster" />
            </div>
          )
        )}
      </div>
    );
  }

  return <></>;
}

export default App;
