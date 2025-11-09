// src/pages/EditCourseAssessments.jsx
import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../../../shared/context/AppContext";
import {
  getAssessmentsByCourse,
  getQuestions,
  deleteAssessment,
  updateAssessment,
  createAssessmentWithQuestions,
} from "../../../services/assessmentService";

const API_BASE = "/api/v1";

const EditCourseAssessments = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useContext(AppContext);

  const [assessments, setAssessments] = useState([]);
  const [assessmentsWithQuestions, setAssessmentsWithQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAssessmentTitle, setNewAssessmentTitle] = useState("");
  const [newAssessmentDescription, setNewAssessmentDescription] = useState("");
  const [newQuestions, setNewQuestions] = useState([
    { text: "", options: ["", "", ""], answer: "" },
  ]);

  useEffect(() => {
    const fetchAssessmentsAndQuestions = async () => {
      try {
        setLoading(true);
        // Fetch assessments for this course
        const assessmentsData = await getAssessmentsByCourse(
          parseInt(id),
          currentUser.id,
          currentUser.role
        );

        // Fetch questions for each assessment
        const assessmentsWithQuestionsData = await Promise.all(
          assessmentsData.map(async (assessment) => {
            const questions = await getQuestions(
              assessment.assessmentId,
              currentUser.id,
              currentUser.role
            );
            return {
              ...assessment,
              questions: questions || [],
            };
          })
        );

        setAssessments(assessmentsData);
        setAssessmentsWithQuestions(assessmentsWithQuestionsData);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching assessments:", err);
        toast.error("Failed to load assessments");
        setLoading(false);
      }
    };

    if (currentUser?.id) {
      fetchAssessmentsAndQuestions();
    }
  }, [id, currentUser]);

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );

  const handleAssessmentChange = (idx, field, value) => {
    const updated = [...assessments];
    updated[idx][field] = value;
    setAssessments(updated);
  };

  const handleQuestionChange = (assessIdx, qIdx, field, value) => {
    const updated = [...assessments];
    updated[assessIdx].questions[qIdx][field] = value;
    setAssessments(updated);
  };

  const handleOptionChange = (assessIdx, qIdx, optIdx, value) => {
    const updated = [...assessments];
    updated[assessIdx].questions[qIdx].options[optIdx] = value;
    setAssessments(updated);
  };

  const handleAddQuestionToAssessment = (assessIdx) => {
    const updated = [...assessments];
    updated[assessIdx].questions.push({
      text: "",
      options: ["", "", ""],
      answer: "",
    });
    setAssessments(updated);
  };

  const handleDeleteQuestionFromAssessment = (assessIdx, qIdx) => {
    const updated = [...assessments];
    updated[assessIdx].questions.splice(qIdx, 1);
    setAssessments(updated);
  };

  const handleDeleteAssessment = async (assessId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this assessment? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await deleteAssessment(assessId, currentUser.id);
      setAssessments(assessments.filter((a) => a.assessmentId !== assessId));
      toast.success("Assessment deleted successfully!");
    } catch (err) {
      console.error(err);
      const errorMessage =
        err.response?.data?.message || "Error deleting assessment";
      toast.error(errorMessage);
    }
  };

  const handleAddNewAssessment = async () => {
    if (!newAssessmentTitle.trim()) {
      toast.error("Assessment title is required");
      return;
    }

    // Validate questions
    const validQuestions = newQuestions.filter((q) => q.text.trim() !== "");
    if (validQuestions.length === 0) {
      toast.error("Please add at least one question");
      return;
    }

    try {
      // Prepare assessment data
      const assessmentData = {
        courseId: parseInt(id),
        title: newAssessmentTitle.trim(),
        description: newAssessmentDescription.trim() || "No description",
        assessmentType: "QUIZ",
        totalMarks: validQuestions.length * 10,
        passingMarks: validQuestions.length * 6,
        duration: 60,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      // Prepare questions
      const questionsData = validQuestions.map((q) => ({
        questionText: q.text,
        questionType: "MULTIPLE_CHOICE",
        marks: 10,
        options: q.options
          .filter((opt) => opt.trim() !== "")
          .map((opt) => ({
            optionText: opt,
            isCorrect: opt === q.answer,
          })),
      }));

      // Create assessment with questions
      await createAssessmentWithQuestions(
        assessmentData,
        questionsData,
        currentUser.id
      );

      // Refresh the assessments list
      const updatedAssessments = await getAssessmentsByCourse(
        parseInt(id),
        currentUser.id,
        currentUser.role
      );
      setAssessments(updatedAssessments);

      // Reset form
      setNewAssessmentTitle("");
      setNewAssessmentDescription("");
      setNewQuestions([{ text: "", options: ["", "", ""], answer: "" }]);

      toast.success("New assessment added successfully!");
    } catch (err) {
      console.error(err);
      const errorMessage =
        err.response?.data?.message || "Error adding new assessment";
      toast.error(errorMessage);
    }
  };

  const handleSaveAssessments = async () => {
    try {
      // Note: This is a simplified save - in reality, you'd need to:
      // 1. Update assessment metadata via updateAssessment
      // 2. Add/update/delete questions separately via question endpoints
      // For now, we'll show a message that editing is not yet fully implemented

      toast.info(
        "Full assessment editing will be implemented in next update. Use delete and create new for now."
      );
      navigate("/instructor-dashboard");

      /* TODO: Implement proper update logic
      await Promise.all(
        assessments.map(async (assessment) => {
          // Update assessment
          await updateAssessment(
            assessment.assessmentId,
            {
              courseId: assessment.courseId,
              title: assessment.title,
              description: assessment.description,
              // ... other fields
            },
            currentUser.id
          );
          // Update questions separately...
        })
      );
      */
    } catch (err) {
      console.error(err);
      const errorMessage =
        err.response?.data?.message || "Error saving assessments";
      toast.error(errorMessage);
    }
  };

  const handleNewQuestionChange = (qIdx, field, value) => {
    const updated = [...newQuestions];
    updated[qIdx][field] = value;
    setNewQuestions(updated);
  };
  const handleNewOptionChange = (qIdx, optIdx, value) => {
    const updated = [...newQuestions];
    updated[qIdx].options[optIdx] = value;
    setNewQuestions(updated);
  };
  const handleAddNewQuestion = () => {
    setNewQuestions([
      ...newQuestions,
      { text: "", options: ["", "", ""], answer: "" },
    ]);
  };

  return (
    <div className="max-w-5xl mx-auto p-8 bg-white shadow-xl rounded-2xl mt-10">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">
        ✏️ Edit Assessments
      </h2>

      {assessments.map((assess, aIdx) => (
        <div
          key={assess.id}
          className="mb-6 bg-gray-50 rounded-xl shadow-sm p-5 border"
        >
          <div className="flex justify-between items-center mb-3">
            <input
              value={assess.title}
              onChange={(e) =>
                handleAssessmentChange(aIdx, "title", e.target.value)
              }
              className="border p-2 rounded-lg w-2/3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate(`/grade-submissions/${assess.id}`)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition"
              >
                📊 Grade Submissions
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAssessment(assess.id)}
                className="text-red-600 hover:text-red-800 font-semibold"
              >
                ❌ Delete
              </button>
            </div>
          </div>
          <textarea
            value={assess.description}
            onChange={(e) =>
              handleAssessmentChange(aIdx, "description", e.target.value)
            }
            className="border p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          <div className="mt-4 space-y-3">
            {assess.questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="bg-white p-4 rounded-lg shadow border space-y-2"
              >
                <input
                  placeholder="Question"
                  value={q.text}
                  onChange={(e) =>
                    handleQuestionChange(aIdx, qIdx, "text", e.target.value)
                  }
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-indigo-400"
                />
                {q.options.map((opt, oIdx) => (
                  <input
                    key={oIdx}
                    placeholder={`Option ${oIdx + 1}`}
                    value={opt}
                    onChange={(e) =>
                      handleOptionChange(aIdx, qIdx, oIdx, e.target.value)
                    }
                    className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-indigo-400"
                  />
                ))}
                <input
                  placeholder="Answer"
                  value={q.answer}
                  onChange={(e) =>
                    handleQuestionChange(aIdx, qIdx, "answer", e.target.value)
                  }
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-green-400"
                />
                <button
                  type="button"
                  onClick={() => handleDeleteQuestionFromAssessment(aIdx, qIdx)}
                  className="text-sm text-red-500 hover:text-red-700 font-semibold"
                >
                  Delete Question
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => handleAddQuestionToAssessment(aIdx)}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow"
            >
              ➕ Add Question
            </button>
          </div>
        </div>
      ))}

      <div className="border p-6 rounded-xl bg-gray-50 shadow-inner">
        <h3 className="font-bold text-lg text-gray-700 mb-3">
          ➕ Create New Assessment
        </h3>
        <input
          placeholder="Title"
          value={newAssessmentTitle}
          onChange={(e) => setNewAssessmentTitle(e.target.value)}
          className="w-full border p-2 rounded-lg mb-2 focus:ring-2 focus:ring-indigo-400"
        />
        <textarea
          placeholder="Description"
          value={newAssessmentDescription}
          onChange={(e) => setNewAssessmentDescription(e.target.value)}
          className="w-full border p-2 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-400"
        />
        {newQuestions.map((q, qIdx) => (
          <div
            key={qIdx}
            className="bg-white border rounded-lg p-4 mb-2 shadow-sm space-y-2"
          >
            <input
              placeholder="Question"
              value={q.text}
              onChange={(e) =>
                handleNewQuestionChange(qIdx, "text", e.target.value)
              }
              className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-indigo-400"
            />
            {q.options.map((opt, oIdx) => (
              <input
                key={oIdx}
                placeholder={`Option ${oIdx + 1}`}
                value={opt}
                onChange={(e) =>
                  handleNewOptionChange(qIdx, oIdx, e.target.value)
                }
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-indigo-400"
              />
            ))}
            <input
              placeholder="Answer"
              value={q.answer}
              onChange={(e) =>
                handleNewQuestionChange(qIdx, "answer", e.target.value)
              }
              className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-green-400"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={handleAddNewQuestion}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow mr-2"
        >
          ➕ Add Question
        </button>
        <button
          type="button"
          onClick={handleAddNewAssessment}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow"
        >
          💾 Save New Assessment
        </button>
      </div>

      {/* Save All */}
      <div className="text-center">
        <button
          type="button"
          onClick={handleSaveAssessments}
          className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl shadow-lg font-semibold"
        >
          ✅ Save All Changes
        </button>
      </div>
    </div>
  );
};

export default EditCourseAssessments;
