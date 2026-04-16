
import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateField, addChatMessage } from './store';
import axios from 'axios';
import { Send, Mic } from 'lucide-react';

export default function LogInteractionScreen() {
  const dispatch = useDispatch();
  const formData = useSelector((state) => state.form);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    alert(`Manual Form Submitted for: ${formData.hcpName}`);
    // Implement manual API post here if needed
  };

  const handleChatSubmit = async () => {
    if (!chatInput.trim()) return;
    
    dispatch(addChatMessage({ role: 'user', content: chatInput }));
    const currentInput = chatInput;
    setChatInput('');
    setIsLoading(true);

    try {
      // Connects to the FastAPI backend running on port 8000
      const response = await axios.post('http://localhost:8000/api/chat', { message: currentInput });
      dispatch(addChatMessage({ role: 'agent', content: response.data.reply }));
    } catch (error) {
      console.error("Chat Error", error);
      dispatch(addChatMessage({ role: 'agent', content: "Error connecting to the AI agent. Make sure the backend is running." }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6 min-h-screen">
      
      {/* Left Column: Structured Form */}
      <div className="flex-1 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Interaction Details</h2>
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">HCP Name</label>
              <input type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                placeholder="Search or select HCP..."
                value={formData.hcpName}
                onChange={(e) => dispatch(updateField({field: 'hcpName', value: e.target.value}))}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Interaction Type</label>
              <select className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={formData.interactionType}
                onChange={(e) => dispatch(updateField({field: 'interactionType', value: e.target.value}))}
              >
                <option>Meeting</option>
                <option>Email</option>
                <option>Call</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topics Discussed</label>
            <div className="relative">
                <textarea className="w-full p-2 border border-gray-300 rounded-md h-28 focus:ring-blue-500 focus:border-blue-500" 
                    placeholder="Enter key discussion points..."
                    value={formData.topicsDiscussed}
                    onChange={(e) => dispatch(updateField({field: 'topicsDiscussed', value: e.target.value}))}
                />
                <button type="button" className="absolute bottom-3 right-3 text-gray-500 hover:text-gray-700">
                  <Mic size={20}/>
                </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Observed/Inferred HCP Sentiment</label>
            <div className="flex gap-6">
              {['Positive', 'Neutral', 'Negative'].map(sent => (
                <label key={sent} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="sentiment" value={sent} 
                    className="text-blue-600 focus:ring-blue-500"
                    checked={formData.sentiment === sent}
                    onChange={(e) => dispatch(updateField({field: 'sentiment', value: e.target.value}))}
                  /> {sent}
                </label>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <button type="submit" className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700 transition-colors">
              Log Manual Entry
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: AI Chat Assistant */}
      <div className="w-full md:w-[400px] flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b bg-blue-50 rounded-t-lg flex items-center gap-2 text-blue-800 font-medium">
           <div className="w-2 h-2 rounded-full bg-blue-600"></div>
           AI Assistant
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[600px] min-h-[400px] bg-gray-50">
          <div className="bg-white border p-3 rounded-lg text-sm text-gray-700 shadow-sm w-5/6">
            Log interaction details here via chat (e.g., "Met Dr. Smith, discussed Product X efficacy, positive sentiment.")
          </div>
          
          {formData.chatHistory.map((msg, idx) => (
            <div key={idx} className={`p-3 rounded-lg text-sm shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white ml-auto w-5/6' : 'bg-white border text-gray-800 mr-auto w-5/6'}`}>
              {msg.content}
            </div>
          ))}
          {isLoading && (
            <div className="text-sm text-gray-500 italic p-2">AI is typing...</div>
          )}
        </div>

        <div className="p-4 border-t bg-white rounded-b-lg flex gap-2">
          <input 
            type="text" 
            placeholder="Describe interaction..." 
            className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
            disabled={isLoading}
          />
          <button 
            onClick={handleChatSubmit} 
            disabled={isLoading}
            className="bg-gray-700 text-white p-2 rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400"
          >
             <Send size={20} />
          </button>
        </div>
      </div>
      
    </div>
  );
}