from flask import Flask, request, jsonify
import math

app = Flask(__name__)


@app.route('/calculate', methods=['POST'])
def calculate():
    """Process arithmetic requests sent from the Node.js gateway."""
    data = request.get_json(silent=True) or {}
    num1 = data.get('num1', 0)
    num2 = data.get('num2', 0)
    operation = data.get('operation', 'add')

    if operation == 'add':
        result = num1 + num2
    elif operation == 'subtract':
        result = num1 - num2
    elif operation == 'multiply':
        result = num1 * num2
    elif operation == 'divide':
        if num2 == 0:
            result = 'Error: Division by zero'
        else:
            result = num1 / num2
    elif operation == 'modulo':
        if num2 == 0:
            result = 'Error: Division by zero'
        else:
            result = num1 % num2
    elif operation == 'power':
        result = num1 ** num2
    elif operation == 'square_root':
        if num1 < 0:
            result = 'Error: Square root of a negative number is not defined in real numbers'
        else:
            result = math.sqrt(num1)
    else:
        result = 'Invalid operation'

    return jsonify({
        'status': 'success',
        'input': data,
        'result': result,
        'message': 'Python processed your request successfully!'
    })


@app.route('/ping', methods=['GET'])
def ping():
    """Health check endpoint to verify the Python service is running."""
    return jsonify({'status': 'Python is running!'})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)