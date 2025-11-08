from flask import Flask, jsonify
from flask_cors import CORS
import feedparser





# this is not used in code 




app = Flask(__name__)
CORS(app)  # Enable CORS for React

@app.route('/api/news', methods=['GET'])
def get_covid_news():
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

if __name__ == '__main__':
    app.run(port=8000)
