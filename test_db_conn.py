import psycopg2
import sys

try:
    conn = psycopg2.connect(
        dbname='univer_db',
        user='postgres',
        password='',
        host='localhost',
        port='5432'
    )
    print("Connection successful!")
    conn.close()
except Exception as e:
    print(f"Error type: {type(e)}")
    print(f"Error: {e}")
    # Print the raw bytes if it's a UnicodeDecodeError
    if isinstance(e, UnicodeDecodeError):
        print(f"Object: {e.object}")
        print(f"Start: {e.start}")
        print(f"End: {e.end}")
        print(f"Reason: {e.reason}")
