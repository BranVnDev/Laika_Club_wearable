import { useState, useEffect, useRef } from 'react';
import wearableService from '../services/wearable.service';

export interface AccelerometerData {
  x: number;
  y: number;
  z: number;
}

export function useAccelerometer() {
  const [data, setData] = useState<AccelerometerData>({ x: 0, y: 0, z: 0 });
  const [isWristRaised, setIsWristRaised] = useState(false);
  const [isFallDetected, setIsFallDetected] = useState(false);
  const [gestureType, setGestureType] = useState<'none' | 'wrist-raise' | 'fall'>('none');

  const lastUpdate = useRef<number>(Date.now());
  const isWristRaisedRef = useRef(false);
  const isFallDetectedRef = useRef(false);
  const accelHistory = useRef<Array<{ x: number; y: number; z: number }>>([]);
  const impactDetected = useRef<boolean>(false);
  const impactTime = useRef<number>(0);

  useEffect(() => {
    wearableService.startAccelerometer((accelData) => {
      setData(accelData);
      const now = Date.now();
      if (now - lastUpdate.current < 80) return;
      lastUpdate.current = now;

      const { x, y, z } = accelData;
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      accelHistory.current.push({ x, y, z });
      if (accelHistory.current.length > 15) {
        accelHistory.current.shift();
      }

      let totalVariance = 1.0;
      if (accelHistory.current.length >= 10) {
        const len = accelHistory.current.length;
        let sumX = 0, sumY = 0, sumZ = 0;
        accelHistory.current.forEach(h => {
          sumX += h.x;
          sumY += h.y;
          sumZ += h.z;
        });
        const meanX = sumX / len;
        const meanY = sumY / len;
        const meanZ = sumZ / len;

        let varSum = 0;
        accelHistory.current.forEach(h => {
          varSum += Math.pow(h.x - meanX, 2) + Math.pow(h.y - meanY, 2) + Math.pow(h.z - meanZ, 2);
        });
        totalVariance = varSum / len;
      }

      if (y > 0.65 && Math.abs(x) < 0.5 && !isWristRaisedRef.current && !isFallDetectedRef.current) {
        isWristRaisedRef.current = true;
        setIsWristRaised(true);
        setGestureType('wrist-raise');

        setTimeout(() => {
          isWristRaisedRef.current = false;
          setIsWristRaised(false);
          setGestureType('none');
        }, 3000);
      }

      if ((magnitude > 3.0 || magnitude < 0.35) && !impactDetected.current && !isFallDetectedRef.current) {
        impactDetected.current = true;
        impactTime.current = now;
      }

      if (impactDetected.current && now - impactTime.current > 1000 && now - impactTime.current < 3500) {
        if (totalVariance < 0.008) {
          impactDetected.current = false;
          isFallDetectedRef.current = true;
          setIsFallDetected(true);
          setGestureType('fall');

          setTimeout(() => {
            isFallDetectedRef.current = false;
            setIsFallDetected(false);
            setGestureType('none');
          }, 15000);
        }
      }

      if (impactDetected.current && now - impactTime.current >= 3500) {
        impactDetected.current = false;
      }
    });

    return () => {
      wearableService.stopAccelerometer();
    };
  }, []);

  const simulateWristRaise = () => {
    if (isWristRaised) return;
    setIsWristRaised(true);
    setGestureType('wrist-raise');
    setTimeout(() => {
      setIsWristRaised(false);
      setGestureType('none');
    }, 4000);
  };

  const simulateFall = () => {
    if (isFallDetected) return;
    setIsFallDetected(true);
    setGestureType('fall');
    setTimeout(() => {
      setIsFallDetected(false);
      setGestureType('none');
    }, 8000);
  };

  return {
    data,
    isWristRaised,
    isFallDetected,
    gestureType,
    simulateWristRaise,
    simulateFall,
  };
}

export default useAccelerometer;
