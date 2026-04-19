// Simple test to check if the news API works
const testNewsAPI = async () => {
  try {
    console.log('Testing news API...');
    const response = await fetch('http://localhost:3000/api/news');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log('API Response:', data);
    console.log('Number of articles:', data.length);
  } catch (error) {
    console.error('API Test Error:', error);
  }
};

testNewsAPI();
