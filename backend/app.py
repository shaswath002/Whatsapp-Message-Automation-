# backend/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import pywhatkit
from datetime import datetime
app = Flask(__name__)
# Enable CORS for the React frontend (running on port 3000 by default)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})

@app.route('/api/send-message', methods=['POST'])
def send_whatsapp_message():
    # 1. Get data from the React request
    data = request.json
    phone_number = data.get('number')
    message = data.get('message')
    date_str = data.get('date')
    time_str = data.get('time')
    
    if not all([phone_number, message, date_str, time_str]):
        return jsonify({"status": "error", "message": "Missing required fields"}), 400
    
    try:
        # 2. Combine date and time to parse it
        datetime_str = f"{date_str} {time_str}"
        scheduled_time = datetime.strptime(datetime_str, '%Y-%m-%d %H:%M')
        
        # 3. Check if the time is in the future (pywhatkit requirement)
        now = datetime.now()
        if scheduled_time < now:
            return jsonify({"status": "error", "message": "Scheduled time must be in the future"}), 400
        
        # 4. Extract hour and minute
        hour = scheduled_time.hour
        minute = scheduled_time.minute
        
        # 5. Execute pywhatkit function
        # Note: pywhatkit uses browser automation, so your browser must be logged into WhatsApp Web
        pywhatkit.sendwhatmsg(
            phone_number,
            message,
            hour,
            minute,
            wait_time=20, # Wait time in seconds before sending
            tab_close=True, # Close the tab after sending
            close_time=3 # Time in seconds to wait before closing the tab
        )
        
        return jsonify({
            "status": "success",
            "message": f"Message scheduled successfully for {scheduled_time.strftime('%H:%M')}!"
        })
        
    except ValueError:
        return jsonify({"status": "error", "message": "Invalid date or time format"}), 400
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"status": "error", "message": f"An unexpected error occurred on the server: {str(e)}"}), 500
    
if __name__ == '__main__':
    # Flask runs on port 5000 by default
    app.run(debug=True)