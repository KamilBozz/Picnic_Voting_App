// let fake_local_session = { username: 'nobody' };

// let fake_local_votesdata = [
//   {
//     date: "2024-04-01",
//     votes: {
//       'who': "yes",
//       'what': "no",
//     },
//   },
//   {
//     date: "2024-04-02",
//     votes: {
//       'what': "no",
//       'when': "yes",
//       'where': "yes",
//     },
//   },
//   {
//     date: "2024-04-03",
//     votes: {
//       'how': "no",
//       'random': Math.random() < 0.5 ? "no" : "yes",
//     },
//   },
// ]


//////  This line, and everything above this line, should be deleted when you get the AJAX working.  Really.






async function getSessionFromBackend() {
  try {
    const response = await fetch("/api/v1/getSession", {credentials: 'include'});
    const data = await response.json();

    return data;
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

async function getVotesFromBackend() {
  try {
    const response = await fetch("/api/v1/votes/list", {
      credentials: 'include'
    });
    
    if (!response.ok) {
      return { success: false, error: "Failed to fetch votes" };
    }

    const data = await response.json();
    return data;
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}






async function setMyVote(day, vote) {

  try {
    const response = await fetch("/api/v1/votes/set", {
      method: "POST",
      headers: { "Content-Type": "application/json"},
      credentials: 'include',
      body: JSON.stringify({ day, vote })
    })

    const data = await response.json();
    return data;
  } catch (error) {
    return { success: false, error: error.toString()}
  }
}






async function ajaxSignup(username, password) {
  try {
    if (!username || !password) {
      return { success: false, error: "need non-empty username and password" };
    }

    const response = await fetch("/api/v1/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    
    if (!response.ok) {
      return { success: false, error: "username already taken" };
    }
    
    return data;
  } catch (error) {
    return { success: false, error: error.toString()}
  }
}


async function ajaxLogin(username, password) {
  try {
    if (!username || !password) {
      return { success: false, error: "need non-empty username and password" };
    }

    const response = await fetch("/api/v1/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    })
    const data = await response.json();
    return data
  } catch (error) {
    return { success: false, error: error.toString()}
  }
}

async function ajaxLogout() {
  try {
    const response = await fetch("/api/v1/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: 'include'
    });
    const data = await response.json();
    return data;
  } catch (error) {
    return { success: false, error: error.toString()}
  }
}


async function getWeather() {
  try {
    const CACHE_KEY = 'weather_cache';
    const CACHE_INTERVAL = 10 * 1000;
    
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      const { data, timestamp } = JSON.parse(cachedData);
      const now = Date.now();
      
      if (now - timestamp < CACHE_INTERVAL) {
        return { success: true, data };
      }
    }

    const locationResponse = await fetch("/api/v1/getLocation");
    if (!locationResponse.ok) {
      return { success: false, error: "Failed to get location" };
    }
    
    const locationData = await locationResponse.json();
    if (!locationData.success) {
      return { success: false, error: locationData.error };
    }

    const keyResponse = await fetch("/api/v1/getToken/openweathermap", {
      credentials: 'include'
    });
    
    if (!keyResponse.ok) {
      return { success: false, error: "Not logged in" };
    }
    
    const keyData = await keyResponse.json();
    if (!keyData.success) {
      return { success: false, error: keyData.error };
    }
    
    const API_KEY = keyData.data;
    const { lat, lon } = locationData.data;

    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    const response = await fetch(url);
    if(!response.ok) {
      return { success: false, error: "Failed to fetch weather data"}
    }

    const data = await response.json()
    let weatherForecast = {}


    const processedDays = new Set()
      
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const currentResponse = await fetch(currentWeatherUrl);
    if (currentResponse.ok) {
      const currentData = await currentResponse.json();
      weatherForecast[todayStr] = {
        temp: Math.round(currentData.main.temp),
        icon: `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png`,
        description: currentData.weather[0].description
      };
      processedDays.add(todayStr);
    }
    
    data.list.forEach(item => {
      const dt = new Date(item.dt * 1000)
      const yyyy = dt.getFullYear()
      const mm = String(dt.getMonth() + 1).padStart(2, '0')
      const dd = String(dt.getDate()).padStart(2, '0')
      const dateStr = `${yyyy}-${mm}-${dd}`

      if (!processedDays.has(dateStr)) {
        processedDays.add(dateStr)
        weatherForecast[dateStr] = {
          temp: Math.round(item.main.temp), 
          icon: `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`,
          description: item.weather[0].description
        }
      }
    })
    
    const cacheData = {
      data: weatherForecast,
      timestamp: Date.now()
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));

    return { success: true, data: weatherForecast }
  } catch (error) {
    return { success: false, error: error.toString()}
  }
}
