import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { 
  ChatBubbleLeftIcon, 
  PlayIcon, 
  StopIcon, 
  QuestionMarkCircleIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  PencilIcon
} from '@heroicons/react/24/outline';

// Base Node Component with inline editing
const BaseNode = ({ 
  data, 
  id, 
  type, 
  icon: Icon, 
  bgColor = 'bg-white', 
  borderColor = 'border-gray-300',
  textColor = 'text-gray-800',
  iconColor = 'text-gray-600'
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label || '');
  const [content, setContent] = useState(data.content || '');
  const inputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleLabelSubmit = useCallback(() => {
    setIsEditing(false);
    if (data.onUpdate) {
      data.onUpdate(id, { ...data, label });
    }
  }, [id, label, data]);

  const handleContentSubmit = useCallback(() => {
    if (data.onUpdate) {
      data.onUpdate(id, { ...data, content });
    }
  }, [id, content, data]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleLabelSubmit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setLabel(data.label || '');
    }
  }, [handleLabelSubmit, data.label]);

  return (
    <div className={`
      relative min-w-[200px] max-w-[300px] rounded-xl shadow-lg border-2 
      ${bgColor} ${borderColor} transition-all duration-200 hover:shadow-xl
      group
    `}>
      {/* Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-blue-500 !border-2 !border-white"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-blue-500 !border-2 !border-white"
      />

      {/* Header */}
      <div className="flex items-center gap-2 p-3 pb-2">
        <Icon className={`w-5 h-5 ${iconColor} flex-shrink-0`} />
        {isEditing ? (
          <input
            ref={inputRef}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={handleLabelSubmit}
            onKeyDown={handleKeyPress}
            className="flex-1 text-sm text-gray-800 font-semibold bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500 rounded px-1"
          />
        ) : (
          <div 
            className={`flex-1 text-sm font-semibold ${textColor} cursor-pointer hover:bg-gray-50 rounded px-1 py-0.5 flex items-center gap-1`}
            onClick={() => setIsEditing(true)}
          >
            {label || 'Untitled Node'}
            <PencilIcon className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity" />
          </div>
        )}
      </div>

      {/* Content */}
      {(content || data.showContent !== false) && (
        <div className="px-3 pb-3">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleContentSubmit}
            placeholder="Add description..."
            className="w-full text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded p-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={2}
          />
        </div>
      )}

      {/* Node Type Badge */}
      <div className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md border">
        <div className={`w-2 h-2 rounded-full ${bgColor.replace('bg-', 'bg-').replace('-50', '-400')}`}></div>
      </div>
    </div>
  );
};

// Specific Node Types
export const StartNode = (props) => (
  <BaseNode
    {...props}
    icon={PlayIcon}
    bgColor="bg-green-50"
    borderColor="border-green-300"
    textColor="text-green-800"
    iconColor="text-green-600"
  />
);

export const MessageNode = (props) => (
  <BaseNode
    {...props}
    icon={ChatBubbleLeftIcon}
    bgColor="bg-blue-50"
    borderColor="border-blue-300"
    textColor="text-blue-800"
    iconColor="text-blue-600"
  />
);

export const QuestionNode = (props) => (
  <BaseNode
    {...props}
    icon={QuestionMarkCircleIcon}
    bgColor="bg-yellow-50"
    borderColor="border-yellow-300"
    textColor="text-yellow-800"
    iconColor="text-yellow-600"
  />
);

export const ConditionNode = (props) => (
  <BaseNode
    {...props}
    icon={ExclamationTriangleIcon}
    bgColor="bg-orange-50"
    borderColor="border-orange-300"
    textColor="text-orange-800"
    iconColor="text-orange-600"
  />
);

export const EndNode = (props) => (
  <BaseNode
    {...props}
    icon={StopIcon}
    bgColor="bg-red-50"
    borderColor="border-red-300"
    textColor="text-red-800"
    iconColor="text-red-600"
    showContent={false}
  />
);

export const ActionNode = (props) => (
  <BaseNode
    {...props}
    icon={CheckCircleIcon}
    bgColor="bg-purple-50"
    borderColor="border-purple-300"
    textColor="text-purple-800"
    iconColor="text-purple-600"
  />
);

// Node types mapping
export const nodeTypes = {
  start: StartNode,
  message: MessageNode,
  question: QuestionNode,
  condition: ConditionNode,
  end: EndNode,
  action: ActionNode,
};
