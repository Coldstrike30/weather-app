const search = document.getElementById('searchInput');
const searchBtn = document.getElementById('SearchBtn');
const realtemp = document.getElementById('TodayTemp');
const card = document.querySelector('.card');
const forecast = document.getElementById('forecastsection')
const container = document.getElementById('ForecastContainer');
const empty = document.getElementById('emptyState');
const daily = document.getElementById('dailyForecast');
const hourly = document.getElementById('timeTempContainer');
const filter = document.getElementById('forecastFilter');
const tableBody = document.getElementById('weeklyTableBody');
const tipsList = document.getElementById('tipsList');
renderPage();


searchBtn.addEventListener("click", onSubmit);
filter.addEventListener("change", filterSelect);




let weekdayName =[];



async function fetchData(query) {
  try {
    const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=3ece03829e6540d6a27101023260602&q=${query}&days=7&aqi=no&alerts=no`);

    if (!response.ok) {
      throw new Error("Location not found");
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error(error);
    return null;
  }
}


async function onSubmit(e) {
    e.preventDefault();
    

    card.innerHTML = "";
    forecast.innerHTML = "";
    daily.innerHTML = "";
    hourly.innerHTML = "";
    tableBody.innerHTML = "";
    tipsList.innerHTML = "";

    const query = search.value.trim();

    if (!query) {
    alert("Please enter a location");
    renderPage(); 
    return;
}

    
    
    const result = await fetchData(query);



    if (!result) {
    alert("Location not found");
     renderPage(); 
    return;
}

    weekdayName = DateTransform(result.forecast.forecastday);
    
    weekdayName.map(day => {
        weekdayName[0].weekday = "Today";
        weekdayName[1].weekday = "Tomorrow";
        return weekdayName;
    });

    weekdayName.forEach((day) => {
        day.formattedhours = day.hour.map(hourObj => {
        const time = new Date(hourObj.time).toLocaleTimeString('en-US', {
                hour: '2-digit',
                hour12: true });

                return {
                    time,
                    temp: hourObj.temp_c,
                };
                
        });
    });

   

    
    

    

    if (query === '') {
        alert('please fill out the search bar');
        return;
    }

    const country = document.createElement('div');
    country.classList.add('country-date');
    country.innerHTML = `<h1 id="countryLocation" class = "Country">${result.location.country}, 
    ${result.location.region}</h1>
        <p id = "DateTime" class = "Date">${weekdayName[0].fullday}</p>
        </div> `;
        
    const current = document.createElement('div');
    current.classList.add('emoji-temp');
    current.innerHTML = `<P class = "Emoji">☀️</P>
        <p id = "TodayTemp" class = "Temp"> ${Math.round(result.current.temp_c)}&deg; </p>
        </div>`;
    const foreTemp = document.createElement('div');
    foreTemp.classList.add('forecast-card');
    foreTemp.innerHTML = `<span>Feels like....</span>
                    <p>${Math.round(result.current.temp_c)} &deg;C</p>


                </div>`;
    const foreHumi = document.createElement('div');
    foreHumi.classList.add('forecast-card');
    foreHumi.innerHTML = `<span>Humidity</span>
                    <p>${Math.round(result.current.humidity)}% </p>


                </div>`;
    const foreWind = document.createElement('div');
    foreWind.classList.add('forecast-card');
    foreWind.innerHTML = `<span>Wind</span>
                    <p>${Math.round(result.current.wind_kph)}&nbsp;km/h</p>


                </div>`;
    const forePrec = document.createElement('div');
    forePrec.classList.add('forecast-card');
    forePrec.innerHTML = `<span>Precipitation</span>
                    <p>${Math.round(result.current.precip_mm)}&nbsp;mm</p>


                </div>`;
    weekdayName.forEach((cards) => {
    const dailyCard = document.createElement('button');
    dailyCard.classList.add('daily-card');
    dailyCard.innerHTML = `<p>${cards.weekday}</p>
                    <span id="dailyEmoji">☀️</span>
                    <span class="highLow">
                      <span id="tueHigh" class="High">${Math.round(cards.day.maxtemp_c)}&deg;</span>
                      <span id="tuelOW" class="Low">${Math.round(cards.day.mintemp_c)}&deg;</span>

                    </span>
                    
                  </button>`;
                  daily.appendChild(dailyCard);
    });
    
       
        card.appendChild(country);
        card.appendChild(current);
        forecast.appendChild(foreTemp);
        forecast.appendChild(foreHumi);
        forecast.appendChild(foreWind);
        forecast.appendChild(forePrec);
        search.value = "";
        
        buildFilterOptions();
        buildWeeklyTable();
        buildTips(weekdayName[0].day);
        filterSelect();
         renderPage();

};

function renderPage() {
  const x = document.querySelectorAll('.country-date').length;

  if (x > 0) {
    empty.style.display = "none";
    container.style.display = "flex"
  }else {
    container.style.display = "none";
    empty.style.display = "block";
  };

  console.log(x)
};

function DateTransform (trans) {

return trans.map(day =>  {
    const dateObj = new Date(day.date + 'T12:00:00');
    
    const weekday = dateObj.toLocaleDateString('en-US', {weekday: 'long'});
    const dateday = dateObj.toLocaleDateString('en-US', {weekday: 'long'});
    const fullday = dateObj.toLocaleDateString('en-US', {
    month: 'long',
    day: '2-digit',
    year: 'numeric',
    });

   
    return {
    weekday,
    dateday,
    fullday,
    hour : day.hour,
    day : day.day,
    date : day.date,
   

    };
    
});


};

function buildFilterOptions() {
    filter.innerHTML = "";
    weekdayName.forEach((day) => {
        const opt = document.createElement('option');
        opt.value = day.dateday;
        opt.textContent = day.weekday;
        filter.appendChild(opt);
    });
};

function buildWeeklyTable() {
    weekdayName.forEach((day) => {
        const row = document.createElement('tr');
        const cells = [
            day.weekday,
            day.day.condition.text,
            `${Math.round(day.day.maxtemp_c)}\u00B0`,
            `${Math.round(day.day.mintemp_c)}\u00B0`,
            `${day.day.daily_chance_of_rain}%`,
            `${Math.round(day.day.avghumidity)}%`,
        ];
        cells.forEach((text, i) => {
            const cell = document.createElement('td');
            cell.textContent = text;
            if (i === 2) cell.classList.add('High');
            if (i === 3) cell.classList.add('Low');
            row.appendChild(cell);
        });
        tableBody.appendChild(row);
    });
};

function buildTips(today) {
    const tips = [];

    if (today.daily_chance_of_rain >= 50) {
        tips.push(`Carry an umbrella, there is a ${today.daily_chance_of_rain}% chance of rain today`);
    }
    if (today.maxtemp_c >= 32) {
        tips.push('It will be very hot, so drink plenty of water and wear light clothes');
    }
    if (today.uv >= 6) {
        tips.push('The sun is strong today, so use sunscreen or wear a cap');
    }
    if (today.maxwind_kph >= 30) {
        tips.push(`It will be windy, with gusts up to ${Math.round(today.maxwind_kph)} km/h`);
    }
    if (today.mintemp_c <= 18) {
        tips.push('It may get chilly, so carry a sweater');
    }
    if (tips.length === 0) {
        tips.push('The weather looks calm, enjoy your day');
    }

    tips.forEach((tip) => {
        const item = document.createElement('li');
        item.textContent = tip;
        tipsList.appendChild(item);
    });
};

function filterSelect() {
    hourly.innerHTML = "";
    const selectDay =  weekdayName.find(day => day.dateday === filter.value) || weekdayName[0];
    if (!selectDay) return;
    console.log(selectDay);

            selectDay.formattedhours.forEach((hour) => {
            const timeTemp = document.createElement('button');;
            timeTemp.classList.add('time-temp');
            timeTemp.innerHTML = `<div class="hourly-emoji">
            <span id="hourlyEmoji">☀️</span>
            <p id="hourlyTime">${hour.time}</p>

            </div>
            <div class="hourly-temp">
            <span id="hourlyTemp">${Math.round(hour.temp)}</span>

            </div>
            </button>`;
            hourly.appendChild(timeTemp);
            });

};





