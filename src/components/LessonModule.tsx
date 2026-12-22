import React, { useRef } from 'react';
import { useUser } from '../contexts/UserContext';
import WhatIsAI from './lessons/WhatIsAI';
import AIvsHuman from './lessons/AIvsHuman';
import AIInRealLife from './lessons/AIInRealLife';
import NeuralNetworks from './lessons/NeuralNetworks';
import ComputerVision from './lessons/ComputerVision';
import AIBias from './lessons/AIBias';

interface LessonModuleProps {
  lessonId: number;
  onComplete: () => void;
}

const LessonModule: React.FC<LessonModuleProps> = ({ lessonId, onComplete }) => {
  const { addXP, completeLesson } = useUser();
  // A ref, because onComplete can fire twice before a state update would show up
  const isCompleted = useRef(false);

  const handleLessonComplete = (xpReward: number) => {
    if (!isCompleted.current) {
      isCompleted.current = true;
      addXP(xpReward);
      completeLesson(lessonId);
      
      // Delay before returning to dashboard to show completion animation
      setTimeout(() => {
        onComplete();
      }, 2000);
    }
  };

  const renderLesson = () => {
    switch (lessonId) {
      case 1:
        return <WhatIsAI onComplete={() => handleLessonComplete(25)} />;
      case 2:
        return <AIvsHuman onComplete={() => handleLessonComplete(30)} />;
      case 3:
        return <AIInRealLife onComplete={() => handleLessonComplete(35)} />;
      case 4:
        return <NeuralNetworks onComplete={() => handleLessonComplete(45)} />;
      case 5:
        return <ComputerVision onComplete={() => handleLessonComplete(50)} />;
      case 6:
        return <AIBias onComplete={() => handleLessonComplete(55)} />;
      default:
        return <div>Lesson not found</div>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {renderLesson()}
    </div>
  );
};

export default LessonModule;