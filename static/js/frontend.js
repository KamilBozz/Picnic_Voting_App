function setLoggedIn(loggedInBoolean) {
  let body = document.body;
  body.dataset.loggedIn = !!loggedInBoolean;
}




function createExistingVote(voter, vote, currentSession) {
  let voteDiv = document.createElement('div');
  voteDiv.innerHTML = "";
  if (vote === "yes") {
    voteDiv.classList.add('vote-yes');
  } else if (vote === "no") {
    voteDiv.classList.add('vote-no');
  }

  if(currentSession && voter === currentSession) {
    voteDiv.classList.add('my-vote')
  }

  voteDiv.innerText = voter;
  return voteDiv;
}

function createOneDayCard(dayData, currentSession, weather) {
  let date = new Date(dayData.date + 'T00:00:00');
  let card = document.createElement('div');
  card.innerHTML = `
      <div class="cardtop">
        <div class="date">
          <div class="dow">${date.toLocaleString("en-CA", { weekday: 'long' })}</div>
          <div class="dom">${date.toLocaleString("en-CA", { month: 'short', day: 'numeric' })}</div>
        </div>
        <div class="weather">
          <div class="temp">
            ?
          </div>
          <div class="weath">
            <img>
          </div>
        </div>
      </div>
      <div class="make-vote">
        <div class="satis-tier forloggedin">
          Can you attend?
          <div class="">
            <button class="vote yes" data-vote="yes">
              Yes ✔️
            </button>
            <button class="vote maybe" data-vote="">
              ??
            </button>
            <button class="vote no" data-vote="no">
              No ❌
            </button>
          </div>
        </div>
      </div>
      <div class="existing-votes">
      </div>
    `
  card.classList.add("card")
  card.dataset.date = dayData.date;

  if (weather) {
    const weatherDiv = card.querySelector('.weather')
    const tempDiv = weatherDiv.querySelector(".temp")
    const weathDiv = weatherDiv.querySelector(".weath")
    if(tempDiv) {
      tempDiv.innerText = `${weather.temp}°C`
    }
    if(weathDiv) {
      const imgElement = weathDiv.querySelector('img')
      if(imgElement) {
        imgElement.src = weather.icon
        imgElement.title = weather.description
      }
    }
  }

  let existingVotesDiv = card.querySelector('.existing-votes');
  for (let [voter, vote] of Object.entries(dayData.votes)) {
    existingVotesDiv.append(createExistingVote(voter, vote, currentSession))
  }

  return card;
}



function updateVotableDays(daysWithVotes, currentSession, weatherForecasts) {
  let daysView = document.querySelector(".days-view");
  if (!daysView) {
    console.error("could not find element to put days into")
    return;
  }

  daysView.innerHTML = '';
  for (let date in daysWithVotes) {
    let votes = daysWithVotes[date];
    let weather = weatherForecasts?.[date];
    daysView.append(createOneDayCard({ date, votes }, currentSession, weather))
  }
}












class FrontendState {

  constructor() {
    this.currentSession = undefined;
    this.daysWithVotes = [];
    this.weatherForecasts = {};
    this.ws = null;
    this.setupWebSocket();
  }

  setupWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    this.ws = new WebSocket(wsUrl);
    
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'voteUpdate') {
        this.refreshAllState();
      }
    };
  }

  async refreshAllState(updateView = true) {
    try {
      const weatherResult = await getWeather();
      if (weatherResult.success) {
        this.weatherForecasts = weatherResult.data;
      }
    } catch (err) {
      console.log("Weather data not available");
    }

    const sessionResult = await getSessionFromBackend();
    if (sessionResult.success && sessionResult.data) {
      this.currentSession = sessionResult.data;
      setLoggedIn(true);
      
      const votesResult = await getVotesFromBackend();
      if (votesResult.success) {
        this.daysWithVotes = votesResult.data;
      }
    } else {
      this.currentSession = null;
      setLoggedIn(false);

      const votesResult = await getVotesFromBackend();
      if (votesResult.success) {
        this.daysWithVotes = votesResult.data;
      }
    }
    
    if (updateView) {
      this.updateView();
    }
  }

  async refreshVotesState(updateView = true) {
    let { success, data, error } = await getVotesFromBackend()
    if (success) {
      this.daysWithVotes = data;
    } else {
      // ha ha I'm being lazy.  can you do better?
      alert(error)
    }
    if (updateView) {
      this.updateView();
    }
  }

  async refreshWeatherState(updateView = true) {
    let { success, data, error } = await getWeather()
    if (success) {
      this.weatherForecasts = data;
    } else {
      // ha ha I'm being lazy.  can you do better?
      alert(error)
    }
    if (updateView) {
      this.updateView();
    }
  }

  async refreshSessionState(updateView = true) {

    try {

      let { success, data, error } = await getSessionFromBackend()
      if (success) {
        this.currentSession = data;
  
        setLoggedIn(!!this.currentSession);
      } else {
        console.error("Session error:", error)
        this.currentSession = null;
        setLoggedIn(false);
        // ha ha I'm being lazy.  can you do better?
        // alert(error)
      }
      if (updateView) {
        this.updateView();
      }
      return !!this.currentSession;
      
    } catch (error) {
      console.error("Error checking session:", error) 
      this.currentSession = null;
      setLoggedIn(false);
      if (updateView) {
        this.updateView();
      }
      return false;
    }
  }

  async updateView() {
    setLoggedIn(!!this.currentSession)

    updateHeader(this.currentSession)

    if(!this.daysWithVotes || Object.keys(this.daysWithVotes).length === 0) {
      await this.refreshVotesState(false);
    }
    updateVotableDays(this.daysWithVotes, this.currentSession, this.weatherForecasts)
  }
}

const fes = new FrontendState();
fes.refreshAllState()

function showAuthError(message) {
  const errorDiv = document.querySelector('.auth-error');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.classList.add('visible');
  }
}






function clearAuthError() {
  const errorDiv = document.querySelector('.auth-error');
  if (errorDiv) {
    errorDiv.textContent = '';
    errorDiv.classList.remove('visible');
  }
}

async function handleAuthEvent(event) {
  event.preventDefault();
  // console.log(event.currentTarget, event.target)
  let usernameInput = event.currentTarget.querySelector('#headerusername');
  let usernameValue = usernameInput.value;
  let passwordInput = event.currentTarget.querySelector('#headerpassword');
  let passwordValue = passwordInput.value;
  let button = event.target.closest('button');
  if (button) {
    clearAuthError(); 
    let authActionName = button?.dataset?.authAction;
    let authActionFunction = {
      signup: ajaxSignup,
      login: ajaxLogin,
      logout: ajaxLogout,
    }[authActionName];

    if (authActionFunction) {
      let authResult = await authActionFunction(usernameValue, passwordValue);
      if (authResult && authResult.success) {
        if (authActionName === 'logout') {
          setLoggedIn(false);
          fes.currentSession = null;
          fes.updateView();
        } else {
          await fes.refreshSessionState();
        }
        usernameInput.value = passwordInput.value = '';
        clearAuthError();
      } else if (authResult) {
        showAuthError(authResult.error);
      } else {
        showAuthError("Unknown network error");
      }
    }
  }
}

const usernameInput = document.querySelector('#headerusername');
const passwordInput = document.querySelector('#headerpassword');

if (usernameInput) {
  usernameInput.addEventListener('input', clearAuthError);
}
if (passwordInput) {
  passwordInput.addEventListener('input', clearAuthError);
}

const authform = document.querySelector('form.authform');
authform.addEventListener("click", handleAuthEvent);

const refreshBtn = document.querySelector('#refresh-btn');
if (refreshBtn) {
  refreshBtn.addEventListener('click', () => {
    fes.refreshVotesState();
  });
}

async function handleVoteEvent(event) {
  event.preventDefault();
  let button = event.target.closest('button.vote');
  // console.log(button)

  if (button) {
    let voteVal;
    if (button.classList.contains('yes')) { voteVal = 'yes'; }
    if (button.classList.contains('no')) { voteVal = 'no'; }
    if (button.classList.contains('maybe')) { voteVal = 'maybe'; }
    let cardDiv = button.closest("div.card");
    if (!voteVal || !cardDiv) {
      // console.log({ voteVal, cardDiv })
      return;
    }
    let cardDate = cardDiv.dataset.date
    let voteActionResult = await setMyVote(cardDate, voteVal)

    if (voteActionResult) {
      await fes.refreshVotesState();
    }

  }
}

const daysViewDiv = document.querySelector('section.days-view');
daysViewDiv.addEventListener("click", handleVoteEvent);

function updateHeader(session) {
  const loggedInSpan = document.querySelector('.forloggedin span');
  if (loggedInSpan && session) {
    loggedInSpan.textContent = `Logged in as ${session.username}!`;
  } else if (loggedInSpan) {
    loggedInSpan.textContent = 'Logged in!';
  }
}
