import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

export function useAsyncStorage<T>(key: string, defaultValue: T) {
    const [value, setValue] = useState<T>(defaultValue);
    const [isLoading, setIsLoading] = useState(true);
  
    useEffect(() => {
      const loadValue = async () => {
        try {
          const storedValue = await AsyncStorage.getItem(key);
          if (storedValue !== null) {
            setValue(JSON.parse(storedValue));
          }
        } catch (error) {
          console.error(`Error reading ${key} from AsyncStorage:`, error);
        } finally {
          setIsLoading(false);
        }
      };
  
      loadValue();
    }, [key]);
  
    const setStoredValue = async (newValue: T) => {
      try {
        await AsyncStorage.setItem(key, JSON.stringify(newValue));
        setValue(newValue);
      } catch (error) {
        console.error(`Error writing ${key} to AsyncStorage:`, error);
      }
    };
  
    return { value, setValue: setStoredValue, isLoading };
  }