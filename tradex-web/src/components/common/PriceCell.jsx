import React, { useEffect, useRef, useState } from 'react';

const PriceCell = ({ value, className = "", formatter = (v) => v }) => {
  const prevValueRef = useRef(value);
  const [flashClass, setFlashClass] = useState('');

  useEffect(() => {
    // Detect price movement explicitly compared to prev val rendering
    if (value > prevValueRef.current) {
      setFlashClass('flash-green');
    } else if (value < prevValueRef.current) {
      setFlashClass('flash-red');
    }
    
    prevValueRef.current = value;
    
    // Keyframe explicitly runs 400ms, removing class reverts styling to inherit
    const timer = setTimeout(() => {
      setFlashClass('');
    }, 400);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <span className={`transition-colors duration-200 rounded px-1 -mx-1 ${flashClass} ${className} font-mono`}>
      {formatter(value)}
    </span>
  );
};

export default PriceCell;
