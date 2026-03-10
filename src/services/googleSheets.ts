import { SavedReport, Transaction, AppSettings } from '../types/app';

export async function fetchFromGoogleSheets(scriptUrl: string) {
  try {
    const response = await fetch(scriptUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    // Suppress console.error to avoid spamming the console on network/CORS errors
    throw error;
  }
}

export async function postToGoogleSheets(
  scriptUrl: string, 
  action: string, 
  data: any
) {
  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      body: JSON.stringify({ action, data }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    return result;
  } catch (error) {
    // Suppress console.error to avoid spamming the console on network/CORS errors
    throw error;
  }
}
