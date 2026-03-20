import { useState, useEffect } from 'react';
import { MessageSquare, Play, Clock, Star, CheckCircle, Lightbulb, ArrowRight, RotateCcw } from 'lucide-react';
import { interviewService } from '../services/api';
import { toast } from '../components/Toast';

const Interview = () => {
  const [practice, setPractice] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Behavioral');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const response = await interviewService.getHistory();
      setHistory(response.data.practices);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const startPractice = async () => {
    setLoading(true);
    setPractice(null);
    setCurrentQuestion(0);
    setAnswer('');
    setFeedback(null);
    
    try {
      const response = await interviewService.startPractice({ category: selectedCategory });
      setPractice(response.data.practice);
      toast.success(`Started ${selectedCategory} interview practice`);
    } catch (error) {
      toast.error('Failed to start practice session');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) {
      toast.error('Please enter your answer');
      return;
    }

    setLoading(true);
    try {
      const response = await interviewService.submitAnswer({
        practiceId: practice._id,
        questionIndex: currentQuestion,
        answer
      });
      setFeedback(response.data.question);
    } catch (error) {
      toast.error('Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < practice.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setAnswer('');
      setFeedback(null);
    }
  };

  const completePractice = async () => {
    setLoading(true);
    try {
      await interviewService.completePractice(practice._id);
      toast.success('Practice session completed!');
      fetchHistory();
      setPractice(null);
      setCurrentQuestion(0);
      setAnswer('');
      setFeedback(null);
    } catch (error) {
      toast.error('Failed to complete practice');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Technical', 'HR', 'Behavioral', 'Aptitude'];

  if (practice) {
    const question = practice.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / practice.questions.length) * 100;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{practice.category} Interview Practice</h1>
            <p className="text-gray-500">Question {currentQuestion + 1} of {practice.questions.length}</p>
          </div>
          <button onClick={() => setPractice(null)} className="btn-secondary">
            End Session
          </button>
        </div>

        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">{question.question}</h2>
              <p className="text-sm text-gray-500">Think about your answer and type it below</p>
            </div>
          </div>

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            disabled={!!feedback}
          />

          {!feedback ? (
            <div className="mt-4 flex justify-end">
              <button
                onClick={submitAnswer}
                disabled={loading || !answer.trim()}
                className="btn-primary flex items-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Submit Answer <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span className="font-semibold text-green-900">Score: {feedback.rating}/10</span>
                </div>
                <p className="text-green-800">{feedback.feedback}</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-blue-900">Suggested Answer</span>
                </div>
                <p className="text-blue-800">{question.suggestedAnswer}</p>
              </div>

              <div className="flex justify-end gap-3">
                {currentQuestion < practice.questions.length - 1 ? (
                  <button onClick={nextQuestion} className="btn-primary flex items-center gap-2">
                    Next Question <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button onClick={completePractice} className="btn-primary flex items-center gap-2">
                    Complete Session <CheckCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-purple-600 to-blue-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">AI Interview Practice</h1>
        <p className="text-purple-100">Practice with simulated interview questions and get instant feedback</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Start New Practice</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Category</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`p-3 rounded-lg border text-center font-medium transition-all ${
                      selectedCategory === cat
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={startPractice}
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  Start Practice Session
                </>
              )}
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">How It Works</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-1">Select Category</h3>
                <p className="text-sm text-gray-500">Choose the type of interview questions</p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-purple-600 font-bold">2</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-1">Answer Questions</h3>
                <p className="text-sm text-gray-500">Type your answers to interview questions</p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-green-600 font-bold">3</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-1">Get Feedback</h3>
                <p className="text-sm text-gray-500">Receive AI-powered feedback on your answers</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Practice History</h2>
          {loadingHistory ? (
            <div className="flex items-center justify-center h-32">
              <div className="w-6 h-6 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No practice sessions yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.slice(0, 5).map((item) => (
                <div key={item._id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-900">{item.category}</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-medium">{item.score || 0}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {new Date(item.startedAt).toLocaleDateString()}
                    <span className={`px-1.5 py-0.5 rounded ${
                      item.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Interview;
