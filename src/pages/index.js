import { useState, useCallback } from 'react';
import FlowCanvas from "@/components/FlowDiagram";
import AiAssistant from "@/components/FlowAssistant";

export default function Home() {
  const [aiCommands, setAiCommands] = useState([]);
  const [aiResponse, setAiResponse] = useState('');

  const handleAiCommand = useCallback((command) => {
    setAiCommands(prev => [...prev, command]);
  }, []);

  const handleAiResponse = useCallback((response) => {
    setAiResponse(response);
  }, []);

  const clearAiResponse = useCallback(() => {
    setAiResponse('');
  }, []);

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-gray-100">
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
