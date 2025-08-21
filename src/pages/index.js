import { useState, useCallback } from 'react';
import FlowCanvas from "@/components/FlowDiagram";
import AiAssistant from "@/components/FlowAssistant";

export default function Home() {
  const [aiCommands, setAiCommands] = useState([]);
  const [aiResponse, setAiResponse] = useState('');

  // Handle commands from AI Assistant
  const handleAiCommand = useCallback((command) => {
    setAiCommands(prev => [...prev, command]);
  }, []);

  // Handle responses from FlowDiagram back to AI Assistant
  const handleAiResponse = useCallback((response) => {
    setAiResponse(response);
  }, []);

  // Clear AI response after it's been displayed
  const clearAiResponse = useCallback(() => {
    setAiResponse('');
  }, []);

  return (
    <div className="h-screen flex bg-gray-100">
      <FlowCanvas 
        aiCommands={aiCommands}
        onAiResponse={handleAiResponse}
      />
      <AiAssistant 
        onCommand={handleAiCommand}
        aiResponse={aiResponse}
        clearResponse={clearAiResponse}
      />
    </div>
  );
}
