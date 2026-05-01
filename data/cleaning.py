import pandas as pd

df = pd.read_csv("data/Cars Datasets 2025.csv", encoding = 'latin1')
#loading

def extract_num(series):
    return series.astype(str).str.extract(r"(\d+\.?\d*)")[0].astype(float)
#extraction helper

clean = pd.DataFrame({
    "company" : df['Company Names'],
    "car" : df['Cars Names'],
    "horsepower" : extract_num(df['HorsePower']),
    "top_speed" : extract_num(df['Total Speed']),
    "zero_to_100" : extract_num(df['Performance(0 - 100 )KM/H']),
    "torque" : extract_num(df['Torque']),
    "price" : df['Cars Prices']
        .astype(str)
        .str.replace(r"[^0-9.]", "", regex = True)
        .replace("", None)
        .astype(float)
})
#Building the cleaned dataset

clean = clean.dropna(subset=[
    "car",
    "horsepower",
    "torque",
    "top_speed",
    "zero_to_100",
    "price"
])
#Dropping bad rows

clean.to_csv("cars_clean.csv", index=False)
#saving
