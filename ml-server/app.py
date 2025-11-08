
from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
import requests
import feedparser
import folium
from folium.plugins import MarkerCluster
import os
import numpy as np
from tensorflow.keras.models import load_model 
from PIL import Image
import io

app = Flask(__name__)
CORS(app)


try:
    model = load_model('model/xray_cnn_model.h5') 
    print("✅ Model loaded successfully")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None

# ------------------- COVID X-RAY PREDICTION -------------------   (used)
@app.route('/api/predict-covid', methods=['POST'])
def predict_covid():
    if not model:
        return jsonify({'error': 'Model not loaded'}), 500
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    try:
        # Process the image
        img = Image.open(file.stream).convert('L')  # Convert to grayscale
        img = img.resize((64, 64))
        img_array = np.array(img).reshape(1, 64, 64, 1) / 255.0
        
        # Make prediction
        prediction = model.predict(img_array)
        class_names = ['Normal', 'COVID-19']
        predicted_class = class_names[np.argmax(prediction)]
        confidence = float(np.max(prediction))
        
        return jsonify({
            'prediction': predicted_class,
            'confidence': confidence,
            'class_probabilities': {
                'Normal': float(prediction[0][0]),
                'COVID-19': float(prediction[0][1])
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500



# ------------------- COVID STATS (India + Global) -------------------  (used)
@app.route('/api/covid-stats', methods=['GET'])
def get_covid_stats():
    try:
        india_url = 'https://disease.sh/v3/covid-19/countries/India'
        global_url = 'https://disease.sh/v3/covid-19/all'

        india_res = requests.get(india_url).json()
        global_res = requests.get(global_url).json()

        # If today values are 0, calculate manually from yesterday's data
        if india_res.get('todayCases', 0) == 0 or india_res.get('todayRecovered', 0) == 0 or india_res.get('todayDeaths', 0) == 0:
            hist_url = 'https://disease.sh/v3/covid-19/historical/India?lastdays=2'
            hist_data = requests.get(hist_url).json()['timeline']
            dates = list(hist_data['cases'].keys())
            india_res['todayCases'] = hist_data['cases'][dates[1]] - hist_data['cases'][dates[0]]
            india_res['todayRecovered'] = hist_data['recovered'][dates[1]] - hist_data['recovered'][dates[0]]
            india_res['todayDeaths'] = hist_data['deaths'][dates[1]] - hist_data['deaths'][dates[0]]

        if global_res.get('todayCases', 0) == 0 or global_res.get('todayRecovered', 0) == 0 or global_res.get('todayDeaths', 0) == 0:
            hist_url = 'https://disease.sh/v3/covid-19/historical/all?lastdays=2'
            hist_data = requests.get(hist_url).json()
            dates = list(hist_data['cases'].keys())
            global_res['todayCases'] = hist_data['cases'][dates[1]] - hist_data['cases'][dates[0]]
            global_res['todayRecovered'] = hist_data['recovered'][dates[1]] - hist_data['recovered'][dates[0]]
            global_res['todayDeaths'] = hist_data['deaths'][dates[1]] - hist_data['deaths'][dates[0]]

        stats = {
            'india': {
                'cases': india_res['cases'],
                'recovered': india_res['recovered'],
                'deaths': india_res['deaths'],
                'active': india_res['active'],
                'todayCases': india_res['todayCases'],
                'todayRecovered': india_res['todayRecovered'],
                'todayDeaths': india_res['todayDeaths'],
                'country': india_res['country']
            },
            'global': {
                'cases': global_res['cases'],
                'recovered': global_res['recovered'],
                'deaths': global_res['deaths'],
                'active': global_res['active'],
                'todayCases': global_res['todayCases'],
                'todayRecovered': global_res['todayRecovered'],
                'todayDeaths': global_res['todayDeaths'],
                'affectedCountries': global_res['affectedCountries'],
                'tests': global_res['tests'],
                'population': global_res['population']
            }
        }
        return jsonify(stats)
    except Exception as e:
        print("Error in /api/covid-stats:", e)
        return jsonify({'error': 'Could not fetch COVID stats'}), 500


# ------------------- COVID NEWS -------------------      (used)
@app.route('/api/news', methods=['GET'])
def get_covid_news():
    try:
        url = 'https://news.google.com/rss/search?q=covid+india&hl=en-IN&gl=IN&ceid=IN:en'
        feed = feedparser.parse(url)

        news_list = []
        for entry in feed.entries[:10]:
            news_item = {
                'title': entry.title,
                'link': entry.link,
                'date': entry.published,
                'source': entry.get('source', {}).get('title', 'Google News')
            }
            news_list.append(news_item)

        return jsonify(news_list)
    except Exception as e:
        print("Error in /api/news:", e)
        return jsonify({'error': 'Could not fetch news'}), 500  



# ------------------- COVID TREND (Last 7 Days) -------------------  ( used )
@app.route('/api/covid-trend', methods=['GET'])
def get_covid_trend():
    try:
        url = 'https://disease.sh/v3/covid-19/historical/India?lastdays=8'
        res = requests.get(url)
        data = res.json()

        timeline = data['timeline']
        dates = list(timeline['cases'].keys())

        trend = []
        for i in range(1, len(dates)):
            trend.append({
                'date': dates[i],
                'new_cases': timeline['cases'][dates[i]] - timeline['cases'][dates[i - 1]],
                'new_recovered': timeline['recovered'][dates[i]] - timeline['recovered'][dates[i - 1]],
                'new_deaths': timeline['deaths'][dates[i]] - timeline['deaths'][dates[i - 1]],
            })

        return jsonify(trend)
    except Exception as e:
        print("Error in /api/covid-trend:", e)
        return jsonify({'error': 'Could not fetch trend data'}), 500

# ------------------- VACCINE DATA -------------------
@app.route('/api/vaccine-data')
def get_vaccine_data():
    try:
        url = 'https://disease.sh/v3/covid-19/vaccine/coverage/countries/India?lastdays=1'
        res = requests.get(url).json()
        doses_given = list(res['timeline'].values())[0]

        vaccinated = int(doses_given / 2)
        population = requests.get('https://disease.sh/v3/covid-19/countries/India').json()['population']

        return jsonify({
            'vaccinated': vaccinated,
            'population': population,
            'unvaccinated': population - vaccinated
        })
    except Exception as e:
        print("Vaccine API error:", e)
        return jsonify({'error': 'Could not fetch vaccine data'}), 500

# ------------------- FOLIUM COVID MAP -------------------
# from flask import send_file
# import requests
# import folium
# from folium.plugins import MarkerCluster


@app.route('/api/map')
def covid_map():
    # Coordinates for some Indian states
    state_coords = {
        "Maharashtra": [19.7515, 75.7139],
        "Delhi": [28.6139, 77.209],
        "Gujarat": [22.2587, 71.1924],
        "Karnataka": [15.3173, 75.7139],
        "Tamil Nadu": [11.1271, 78.6569],
        "Uttar Pradesh": [26.8467, 80.9462],
        "West Bengal": [22.9868, 87.8550],
        "Rajasthan": [27.0238, 74.2179],
        "Bihar": [25.0961, 85.3131],
        "Kerala": [10.8505, 76.2711],
    }

    try:
        res = requests.get("https://api.rootnet.in/covid19-in/stats/latest")
        data = res.json()
        regional_data = data['data']['regional']
    except Exception as e:
        print(f"Error fetching or parsing data: {e}")
        return "<h3>Error fetching state data for map.</h3>"

    # Create base map
    m = folium.Map(location=[22.0, 80.0], zoom_start=5)
    marker_cluster = MarkerCluster().add_to(m)

    for state_data in regional_data:
        state = state_data["loc"]
        confirmed = state_data["totalConfirmed"]
        recovered = state_data["discharged"]
        deaths = state_data["deaths"]

        if state in state_coords:
            lat, lon = state_coords[state]
            tooltip = f"{state}"
            popup = f"""
                <b>{state}</b><br/>
                Confirmed: {confirmed}<br/>
                Recovered: {recovered}<br/>
                Deaths: {deaths}
            """
            folium.Marker(
                location=[lat, lon],
                popup=popup,
                tooltip=tooltip,
                icon=folium.Icon(color="red" if confirmed > 100000 else "green", icon="info-sign")
            ).add_to(marker_cluster)

    # Save and serve the map
    map_path = 'templates/covid_map.html'
    m.save(map_path)
    return send_file(map_path)



# ------------------- COMPARE COUNTRIES -------------------
@app.route('/api/compare')
def compare_countries():
    c1 = request.args.get('country1', 'India')
    c2 = request.args.get('country2', 'USA')

    try:
        url1 = f"https://disease.sh/v3/covid-19/countries/{c1}"
        url2 = f"https://disease.sh/v3/covid-19/countries/{c2}"

        data1 = requests.get(url1).json()
        data2 = requests.get(url2).json()

        return jsonify({
            c1: {
                "cases": data1["cases"],
                "deaths": data1["deaths"],
                "recovered": data1["recovered"],
                "population": data1["population"]
            },
            c2: {
                "cases": data2["cases"],
                "deaths": data2["deaths"],
                "recovered": data2["recovered"],
                "population": data2["population"]
            }
        })
    except Exception as e:
        print("Comparison API error:", e)
        return jsonify({'error': 'Could not compare countries'}), 500




@app.route('/api/compare-vaccine')
def compare_vaccine_data():
    c1 = request.args.get('country1', 'India')
    c2 = request.args.get('country2', 'USA')

    try:
        # Get vaccination data (total doses)
        url1 = f"https://disease.sh/v3/covid-19/vaccine/coverage/countries/{c1}?lastdays=1"
        url2 = f"https://disease.sh/v3/covid-19/vaccine/coverage/countries/{c2}?lastdays=1"

        vac_data1 = requests.get(url1).json()
        vac_data2 = requests.get(url2).json()

        doses1 = list(vac_data1['timeline'].values())[0]
        doses2 = list(vac_data2['timeline'].values())[0]

        # Get population data
        pop1 = requests.get(f"https://disease.sh/v3/covid-19/countries/{c1}").json()['population']
        pop2 = requests.get(f"https://disease.sh/v3/covid-19/countries/{c2}").json()['population']

        # Estimate vaccinated people (assuming 2 doses per person)
        vaccinated1 = int(doses1 / 2)
        vaccinated2 = int(doses2 / 2)

        unvaccinated1 = max(0, pop1 - vaccinated1)
        unvaccinated2 = max(0, pop2 - vaccinated2)

        return jsonify({
            c1: {
                'population': pop1,
                'total_doses': doses1,
                'vaccinated': vaccinated1,
                'unvaccinated': unvaccinated1
            },
            c2: {
                'population': pop2,
                'total_doses': doses2,
                'vaccinated': vaccinated2,
                'unvaccinated': unvaccinated2
            }
        })
    except Exception as e:
        print("Vaccine Compare API Error:", e)
        return jsonify({'error': 'Failed to compare vaccine data'}), 500
    
    
# -------------------- states data  svg map  ---------------------
@app.route("/api/covid-states", methods=["GET"])
def get_state_data():
    try:
        url = "https://disease.sh/v3/covid-19/gov/India"
        res = requests.get(url)
        data = res.json()

        states_data = []
        for state, values in data['states'].items():
            states_data.append({
                "state": state,
                "cases": values.get("cases", 0),
                "deaths": values.get("deaths", 0),
                "recovered": values.get("recovered", 0)
            })

        return jsonify({"states": states_data})
    except Exception as e:
        print("Error fetching state data:", e)
        return jsonify({"error": "Could not fetch state data"}), 500











import pandas as pd
import numpy as np
from pymongo import MongoClient
import re
from datetime import datetime


# ------------------- REVIEW ANALYSIS -------------------
@app.route('/api/review-analysis', methods=['GET'])
def get_review_analysis():
    """API endpoint to get review analysis data"""
    try:
        # Connect to MongoDB
        client = MongoClient('mongodb://localhost:27017/')
        db = client['covid_shield_shop']
        
        # Fetch reviews with hospital and patient information
        pipeline = [
            {
                "$lookup": {
                    "from": "users",
                    "localField": "hospital",
                    "foreignField": "_id",
                    "as": "hospital_info"
                }
            },
            {
                "$unwind": "$hospital_info"
            },
            {
                "$lookup": {
                    "from": "users",
                    "localField": "patient",
                    "foreignField": "_id",
                    "as": "patient_info"
                }
            },
            {
                "$unwind": "$patient_info"
            },
            {
                "$project": {
                    "_id": 1,
                    "booking": 1,
                    "hospital_id": "$hospital",
                    "hospital_name": "$hospital_info.name",
                    "patient_id": "$patient",
                    "patient_name": "$patient_info.name",
                    "rating": 1,
                    "comment": 1,
                    "createdAt": 1,
                    "updatedAt": 1
                }
            }
        ]
        
        reviews = list(db.reviews.aggregate(pipeline))
        
        if not reviews:
            return jsonify({"error": "No reviews found"}), 404
        
        # Convert to DataFrame for analysis
        df = pd.DataFrame(reviews)
        
        # Data cleaning
        df['comment'] = df['comment'].fillna('')
        df['createdAt'] = pd.to_datetime(df['createdAt'])
        df['comment_length'] = df['comment'].apply(len)
        df['has_comment'] = df['comment_length'] > 0
        
        # Hospital statistics
        hospital_stats = df.groupby('hospital_name').agg(
            review_count=('rating', 'count'),
            avg_rating=('rating', 'mean'),
            last_review_date=('createdAt', 'max')
        ).reset_index()
        
        # Rating distribution
        rating_counts = df['rating'].value_counts().sort_index().to_dict()
        
        # Find hospitals with few reviews
        min_reviews = 3
        few_review_hospitals = hospital_stats[hospital_stats['review_count'] < min_reviews]
        
        # Find hospitals with low ratings
        min_rating = 3
        low_rated_hospitals = hospital_stats[
            (hospital_stats['review_count'] >= min_reviews) & 
            (hospital_stats['avg_rating'] < min_rating)
        ]
        
        # Text analysis
        all_comments = " ".join(df['comment'].astype(str))
        words = re.findall(r'\b[a-zA-Z]{4,}\b', all_comments.lower())
        word_freq = pd.Series(words).value_counts().head(10).to_dict()
        
        # Sentiment analysis
        positive_words = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'helpful', 'friendly', 'clean', 'professional']
        negative_words = ['bad', 'poor', 'terrible', 'horrible', 'awful', 'dirty', 'rude', 'slow', 'unprofessional']
        
        df['positive_mentions'] = df['comment'].apply(
            lambda x: len(re.findall(r'\b(' + '|'.join(positive_words) + r')\b', x.lower())) if isinstance(x, str) else 0
        )
        
        df['negative_mentions'] = df['comment'].apply(
            lambda x: len(re.findall(r'\b(' + '|'.join(negative_words) + r')\b', x.lower())) if isinstance(x, str) else 0
        )
        
        # Prepare response
        response = {
            "summary": {
                "total_reviews": len(df),
                "hospitals_with_reviews": len(hospital_stats),
                "average_rating": df['rating'].mean(),
                "percentage_with_comments": (df['has_comment'].sum() / len(df)) * 100
            },
            "rating_distribution": rating_counts,
            "alerts": {
                "few_reviews": few_review_hospitals.to_dict('records'),
                "low_ratings": low_rated_hospitals.to_dict('records')
            },
            "top_hospitals": hospital_stats.nlargest(5, 'review_count').to_dict('records'),
            "word_frequency": word_freq,
            "sentiment_analysis": {
                "positive_mentions": int(df['positive_mentions'].sum()),
                "negative_mentions": int(df['negative_mentions'].sum())
            }
        }
        
        return jsonify(response)
        
    except Exception as e:
        print(f"Error in review analysis: {e}")
        return jsonify({"error": "Could not analyze reviews"}), 500







# ------------------- MAIN -------------------
if __name__ == '__main__':
    app.run(port=8000)


