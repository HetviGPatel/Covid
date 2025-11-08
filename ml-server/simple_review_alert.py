# from pymongo import MongoClient
# from datetime import datetime

# def get_hospitals_with_few_reviews():
#     """
#     Simple function to find hospitals with less than 5 reviews
#     Prints results to console
#     """
#     # Connect to MongoDB (same as your Node.js app uses)
#     client = MongoClient('mongodb://localhost:27017/')
#     db = client['covid_shield_shop'] 
    
#     # Simple aggregation to count reviews per hospital
#     pipeline = [
#         {
#             "$group": {
#                 "_id": "$hospital",
#                 "review_count": {"$sum": 1},
#                 "latest_review": {"$max": "$createdAt"}
#             }
#         },
#         {
#             "$match": {
#                 "review_count": {"$lt": 3}  # Alert if less than 5 reviews
#             }
#         },
#         {
#             "$lookup": {
#                 "from": "users",
#                 "localField": "_id",
#                 "foreignField": "_id",
#                 "as": "hospital_info"
#             }
#         },
#         {
#             "$unwind": "$hospital_info"
#         },
#         {
#             "$project": {
#                 "hospital_name": "$hospital_info.name",
#                 "review_count": 1,
#                 "latest_review": 1,
#                 "_id": 0
#             }
#         }
#     ]
    
#     results = db.reviews.aggregate(pipeline)
    
#     # Print results
#     print("\nHospitals with few reviews:")
#     print("--------------------------")
#     for hospital in results:
#         print(f"{hospital['hospital_name']}:")
#         print(f"- Reviews: {hospital['review_count']}")
#         print(f"- Last review: {hospital['latest_review'].strftime('%Y-%m-%d')}")
#         print()

# if __name__ == '__main__':
#     print(f"Checking hospital reviews at {datetime.now().strftime('%Y-%m-%d %H:%M')}")
#     get_hospitals_with_few_reviews()










import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from pymongo import MongoClient
from datetime import datetime, timedelta
import re
from scipy import stats
import warnings
warnings.filterwarnings('ignore')

# Set visualization style
plt.style.use('default')
sns.set_palette("husl")

# Connect to MongoDB
def connect_to_mongodb():
    """Establish connection to MongoDB"""
    try:
        client = MongoClient('mongodb://localhost:27017/')
        db = client['covid_shield_shop']
        print("Successfully connected to MongoDB")
        return db
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}")
        return None

# Fetch all reviews with related data
def fetch_review_data(db):
    """Fetch reviews with hospital and patient information"""
    try:
        # Aggregate to get reviews with hospital and patient details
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
        print(f"Fetched {len(reviews)} reviews from database")
        return pd.DataFrame(reviews)
    except Exception as e:
        print(f"Error fetching review data: {e}")
        return pd.DataFrame()

# Data cleaning and preprocessing
def clean_review_data(df):
    """Clean and preprocess the review data"""
    if df.empty:
        return df
        
    df_clean = df.copy()
    
    # Display initial info
    print("\nOriginal DataFrame Info:")
    print("=" * 50)
    print(f"Shape: {df_clean.shape}")
    print(f"Columns: {list(df_clean.columns)}")
    print("\nFirst 5 rows:")
    print(df_clean.head())
    print("\nData types:")
    print(df_clean.dtypes)
    
    # Handle missing values
    print("\nMissing values before cleaning:")
    print(df_clean.isnull().sum())
    
    # Fill missing comments with empty string
    df_clean['comment'] = df_clean['comment'].fillna('')
    
    # Convert date columns to datetime
    df_clean['createdAt'] = pd.to_datetime(df_clean['createdAt'])
    df_clean['updatedAt'] = pd.to_datetime(df_clean['updatedAt'])
    
    # Remove duplicates
    initial_count = len(df_clean)
    df_clean = df_clean.drop_duplicates(subset=['_id'])
    print(f"Removed {initial_count - len(df_clean)} duplicate reviews")
    
    # Extract additional features from dates
    df_clean['review_year'] = df_clean['createdAt'].dt.year
    df_clean['review_month'] = df_clean['createdAt'].dt.month
    df_clean['review_day'] = df_clean['createdAt'].dt.day
    df_clean['day_of_week'] = df_clean['createdAt'].dt.day_name()
    df_clean['days_since_review'] = (datetime.now() - df_clean['createdAt']).dt.days
    
    # Create a comment length feature
    df_clean['comment_length'] = df_clean['comment'].apply(len)
    
    # Create rating categories
    df_clean['rating_category'] = pd.cut(df_clean['rating'], 
                                        bins=[0, 1, 2, 3, 4, 5],
                                        labels=['Very Poor', 'Poor', 'Average', 'Good', 'Excellent'])
    
    print("\nMissing values after cleaning:")
    print(df_clean.isnull().sum())
    
    return df_clean

# Statistical analysis
def perform_statistical_analysis(df):
    """Perform comprehensive statistical analysis"""
    print("\nStatistical Analysis:")
    print("=" * 50)
    
    # Basic statistics
    print("\nDescriptive Statistics for Numerical Columns:")
    print(df[['rating', 'comment_length', 'days_since_review']].describe())
    
    # Correlation analysis
    numerical_cols = ['rating', 'comment_length', 'days_since_review']
    print(f"\nCorrelation Matrix for {numerical_cols}:")
    correlation_matrix = df[numerical_cols].corr()
    print(correlation_matrix)
    
    # Rating distribution
    print("\nRating Distribution:")
    rating_counts = df['rating'].value_counts().sort_index()
    for rating, count in rating_counts.items():
        print(f"Rating {rating}: {count} reviews ({count/len(df)*100:.1f}%)")
    
    # Hospital with least reviews
    hospital_review_counts = df['hospital_name'].value_counts()
    min_reviews = hospital_review_counts.min()
    hospitals_with_least_reviews = hospital_review_counts[hospital_review_counts == min_reviews]
    
    print(f"\nHospitals with the least reviews ({min_reviews} reviews):")
    for hospital, count in hospitals_with_least_reviews.items():
        avg_rating = df[df['hospital_name'] == hospital]['rating'].mean()
        print(f"- {hospital}: {count} reviews, Average rating: {avg_rating:.2f}")
    
    # Hospital with highest reviews
    max_reviews = hospital_review_counts.max()
    hospitals_with_most_reviews = hospital_review_counts[hospital_review_counts == max_reviews]
    
    print(f"\nHospitals with the most reviews ({max_reviews} reviews):")
    for hospital, count in hospitals_with_most_reviews.items():
        avg_rating = df[df['hospital_name'] == hospital]['rating'].mean()
        print(f"- {hospital}: {count} reviews, Average rating: {avg_rating:.2f}")
    
    return hospital_review_counts

# Analyze qualitative vs quantitative data
def analyze_qualitative_quantitative(df):
    """
    Analyze relationship between qualitative and quantitative data
    """
    print("\nQualitative vs Quantitative Analysis:")
    print("=" * 50)
    
    # Two-way cross tabulation between rating category and comment presence
    df['has_comment'] = df['comment_length'] > 0
    cross_tab = pd.crosstab(df['rating_category'], df['has_comment'], 
                           margins=True, margins_name="Total")
    print("Cross Tabulation: Rating Category vs Has Comment")
    print(cross_tab)
    
    # Average rating by comment presence
    print("\nAverage Rating by Comment Presence:")
    comment_rating_stats = df.groupby('has_comment')['rating'].agg(['mean', 'count', 'std'])
    print(comment_rating_stats)
    
    # Average comment length by rating
    print("\nAverage Comment Length by Rating:")
    rating_length_stats = df.groupby('rating')['comment_length'].agg(['mean', 'count', 'std'])
    print(rating_length_stats)
    
    return cross_tab

# Detect and remove outliers
def handle_outliers(df):
    """
    Detect and handle outliers in the data
    """
    print("\nOutlier Detection:")
    print("=" * 50)
    
    # Using IQR method to detect outliers in comment length
    Q1 = df['comment_length'].quantile(0.25)
    Q3 = df['comment_length'].quantile(0.75)
    IQR = Q3 - Q1
    lower_bound = Q1 - 1.5 * IQR
    upper_bound = Q3 + 1.5 * IQR
    
    outliers = df[(df['comment_length'] < lower_bound) | (df['comment_length'] > upper_bound)]
    print(f"Number of outliers in comment length: {len(outliers)}")
    
    # Using Z-score for rating outliers (though ratings are bounded)
    z_scores = np.abs(stats.zscore(df['rating']))
    rating_outliers = df[z_scores > 3]
    print(f"Number of rating outliers (Z-score > 3): {len(rating_outliers)}")
    
    # Remove outliers (optional - for some analyses)
    df_no_outliers = df[(df['comment_length'] >= lower_bound) & (df['comment_length'] <= upper_bound)]
    print(f"Data shape before removing outliers: {df.shape}")
    print(f"Data shape after removing outliers: {df_no_outliers.shape}")
    
    return df_no_outliers

# Text analysis using regular expressions
def analyze_comments(df):
    """
    Analyze review comments using regular expressions
    """
    print("\nText Analysis of Comments:")
    print("=" * 50)
    
    if df.empty or 'comment' not in df.columns:
        print("No comments to analyze")
        return df
    
    # Combine all comments
    all_comments = " ".join(df['comment'].astype(str))
    
    # Find common words using regex
    words = re.findall(r'\b[a-zA-Z]{4,}\b', all_comments.lower())
    word_freq = pd.Series(words).value_counts().head(10)
    
    print("Top 10 most frequent words in comments:")
    for word, count in word_freq.items():
        print(f"{word}: {count}")
    
    # Sentiment analysis based on keywords
    positive_words = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'helpful', 'friendly', 'clean', 'professional']
    negative_words = ['bad', 'poor', 'terrible', 'horrible', 'awful', 'dirty', 'rude', 'slow', 'unprofessional']
    
    df['positive_mentions'] = df['comment'].apply(
        lambda x: len(re.findall(r'\b(' + '|'.join(positive_words) + r')\b', x.lower())) if isinstance(x, str) else 0
    )
    
    df['negative_mentions'] = df['comment'].apply(
        lambda x: len(re.findall(r'\b(' + '|'.join(negative_words) + r')\b', x.lower())) if isinstance(x, str) else 0
    )
    
    print(f"\nTotal positive mentions: {df['positive_mentions'].sum()}")
    print(f"Total negative mentions: {df['negative_mentions'].sum()}")
    
    # Compare sentiment with ratings
    print("\nAverage rating by sentiment mentions:")
    df['sentiment'] = np.where(df['positive_mentions'] > df['negative_mentions'], 'Positive',
                              np.where(df['negative_mentions'] > df['positive_mentions'], 'Negative', 'Neutral'))
    
    sentiment_ratings = df.groupby('sentiment')['rating'].agg(['mean', 'count', 'std'])
    print(sentiment_ratings)
    
    return df

# Create comprehensive visualizations
def create_visualizations(df, hospital_review_counts):
    """
    Create comprehensive visualizations for the review data
    """
    print("\nCreating Visualizations...")
    
    # Set up the plotting style
    plt.style.use('default')
    fig, axes = plt.subplots(3, 2, figsize=(15, 18))
    fig.suptitle('Hospital Reviews Analysis Dashboard', fontsize=16, fontweight='bold')
    
    # 1. Rating distribution
    rating_counts = df['rating'].value_counts().sort_index()
    axes[0, 0].bar(rating_counts.index, rating_counts.values, color='skyblue', alpha=0.7)
    axes[0, 0].set_title('Distribution of Ratings')
    axes[0, 0].set_xlabel('Rating')
    axes[0, 0].set_ylabel('Count')
    axes[0, 0].set_xticks(range(1, 6))
    for i, v in enumerate(rating_counts.values):
        axes[0, 0].text(i+1, v + 0.1, str(v), ha='center')
    
    # 2. Reviews per hospital (top 10)
    top_10_hospitals = hospital_review_counts.head(10)
    axes[0, 1].barh(range(len(top_10_hospitals)), top_10_hospitals.values, color='lightgreen', alpha=0.7)
    axes[0, 1].set_yticks(range(len(top_10_hospitals)))
    axes[0, 1].set_yticklabels([name[:20] + '...' if len(name) > 20 else name for name in top_10_hospitals.index], fontsize=9)
    axes[0, 1].set_title('Top 10 Hospitals by Number of Reviews')
    axes[0, 1].set_xlabel('Number of Reviews')
    
    # 3. Average rating by hospital (for hospitals with at least 3 reviews)
    hospital_avg_rating = df.groupby('hospital_name')['rating'].mean()
    hospital_review_count = df['hospital_name'].value_counts()
    qualified_hospitals = hospital_review_count[hospital_review_count >= 3].index
    qualified_avg_rating = hospital_avg_rating[qualified_hospitals].sort_values(ascending=False)
    
    if len(qualified_avg_rating) > 0:
        axes[1, 0].barh(range(len(qualified_avg_rating)), qualified_avg_rating.values, color='lightcoral', alpha=0.7)
        axes[1, 0].set_yticks(range(len(qualified_avg_rating)))
        axes[1, 0].set_yticklabels([name[:20] + '...' if len(name) > 20 else name for name in qualified_avg_rating.index], fontsize=9)
        axes[1, 0].set_title('Average Rating by Hospital (≥3 reviews)')
        axes[1, 0].set_xlabel('Average Rating')
        axes[1, 0].set_xlim(0, 5)
    else:
        axes[1, 0].text(0.5, 0.5, 'Insufficient data for this visualization', 
                       ha='center', va='center', transform=axes[1, 0].transAxes)
        axes[1, 0].set_title('Average Rating by Hospital (≥3 reviews)')
    
    # 4. Comment length distribution
    axes[1, 1].hist(df['comment_length'], bins=30, color='orange', alpha=0.7, edgecolor='black')
    axes[1, 1].set_title('Distribution of Comment Lengths')
    axes[1, 1].set_xlabel('Comment Length (characters)')
    axes[1, 1].set_ylabel('Frequency')
    
    # 5. Reviews over time (monthly)
    if len(df) > 0:
        df_time = df.set_index('createdAt')
        monthly_reviews = df_time.resample('M').size()
        axes[2, 0].plot(monthly_reviews.index, monthly_reviews.values, marker='o', linestyle='-', color='purple')
        axes[2, 0].set_title('Reviews Over Time (Monthly)')
        axes[2, 0].set_xlabel('Month')
        axes[2, 0].set_ylabel('Number of Reviews')
        axes[2, 0].tick_params(axis='x', rotation=45)
    else:
        axes[2, 0].text(0.5, 0.5, 'No data for time series analysis', 
                       ha='center', va='center', transform=axes[2, 0].transAxes)
        axes[2, 0].set_title('Reviews Over Time (Monthly)')
    
    # 6. Box plot of ratings by comment presence
    if len(df) > 0:
        df.boxplot(column='rating', by='has_comment', ax=axes[2, 1])
        axes[2, 1].set_title('Rating Distribution by Comment Presence')
        axes[2, 1].set_xlabel('Has Comment')
        axes[2, 1].set_ylabel('Rating')
    else:
        axes[2, 1].text(0.5, 0.5, 'No data for this visualization', 
                       ha='center', va='center', transform=axes[2, 1].transAxes)
        axes[2, 1].set_title('Rating Distribution by Comment Presence')
    
    plt.tight_layout()
    plt.savefig('hospital_reviews_analysis.png', dpi=300, bbox_inches='tight')
    plt.show()
    
    # Additional visualizations
    # Heatmap of ratings by day of week and month
    if len(df) > 0:
        pivot_table = df.pivot_table(values='rating', index='day_of_week', 
                                    columns='review_month', aggfunc='mean', fill_value=0)
        
        days_order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        pivot_table = pivot_table.reindex(days_order)
        
        plt.figure(figsize=(12, 8))
        sns.heatmap(pivot_table, annot=True, cmap='YlOrRd', center=3, fmt='.2f')
        plt.title('Average Rating by Day of Week and Month')
        plt.tight_layout()
        plt.savefig('ratings_heatmap.png', dpi=300, bbox_inches='tight')
        plt.show()

# Generate alert report for hospitals with few reviews
def generate_alert_report(df, min_reviews=3, min_avg_rating=2.5):
    """
    Generate alert report for hospitals with few reviews or low ratings
    """
    print("\nGenerating Alert Report:")
    print("=" * 50)
    
    if df.empty:
        print("No data available for alert report")
        return
    
    # Calculate hospital statistics
    hospital_stats = df.groupby('hospital_name').agg(
        review_count=('rating', 'count'),
        avg_rating=('rating', 'mean'),
        last_review_date=('createdAt', 'max')
    ).reset_index()
    
    # Identify hospitals with few reviews
    few_review_hospitals = hospital_stats[hospital_stats['review_count'] < min_reviews]
    
    # Identify hospitals with low ratings (with sufficient reviews)
    low_rated_hospitals = hospital_stats[
        (hospital_stats['review_count'] >= min_reviews) & 
        (hospital_stats['avg_rating'] < min_avg_rating)
    ]
    
    # Identify hospitals with no recent reviews
    current_date = datetime.now()
    no_recent_reviews = hospital_stats[
        (hospital_stats['review_count'] >= 1) &
        ((current_date - hospital_stats['last_review_date']).dt.days > 90)
    ]
    
    print(f"Hospitals with fewer than {min_reviews} reviews:")
    if len(few_review_hospitals) > 0:
        for _, row in few_review_hospitals.iterrows():
            days_since_last = (current_date - row['last_review_date']).days if pd.notnull(row['last_review_date']) else "N/A"
            print(f"- {row['hospital_name']}: {row['review_count']} reviews, "
                  f"Last review: {days_since_last} days ago")
    else:
        print("No hospitals with too few reviews")
    
    print(f"\nHospitals with average rating below {min_avg_rating} (with ≥{min_reviews} reviews):")
    if len(low_rated_hospitals) > 0:
        for _, row in low_rated_hospitals.iterrows():
            print(f"- {row['hospital_name']}: {row['avg_rating']:.2f} average rating "
                  f"({row['review_count']} reviews)")
    else:
        print("No hospitals with low ratings")
    
    print(f"\nHospitals with no reviews in the last 90 days (with at least 1 review):")
    if len(no_recent_reviews) > 0:
        for _, row in no_recent_reviews.iterrows():
            days_since_last = (current_date - row['last_review_date']).days
            print(f"- {row['hospital_name']}: {days_since_last} days since last review "
                  f"({row['review_count']} total reviews)")
    else:
        print("All hospitals have recent reviews")
    
    return {
        'few_review_hospitals': few_review_hospitals,
        'low_rated_hospitals': low_rated_hospitals,
        'no_recent_reviews': no_recent_reviews
    }

# Main execution
def main():
    """Main function to execute the analysis"""
    print("Hospital Reviews Analysis System")
    print("=" * 50)
    
    # Connect to MongoDB
    db = connect_to_mongodb()
    if db is None:
        return
    
    # Fetch data from MongoDB
    reviews_df = fetch_review_data(db)
    
    if reviews_df.empty:
        print("No data fetched from database. Exiting.")
        return
    
    # Clean and preprocess data
    cleaned_df = clean_review_data(reviews_df)
    
    # Perform statistical analysis
    hospital_counts = perform_statistical_analysis(cleaned_df)
    
    # Analyze qualitative vs quantitative data
    cross_tab = analyze_qualitative_quantitative(cleaned_df)
    
    # Handle outliers
    df_no_outliers = handle_outliers(cleaned_df)
    
    # Analyze comments using regex
    df_with_sentiment = analyze_comments(cleaned_df)
    
    # Create visualizations
    create_visualizations(cleaned_df, hospital_counts)
    
    # Generate alert report
    alert_report = generate_alert_report(cleaned_df)
    
    print("\nAnalysis complete! Check the generated visualizations and alert report.")

if __name__ == '__main__':
    main()