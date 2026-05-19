import re

def analyze():
    with open('app/main.py', 'r', encoding='utf-8') as f:
        content = f.read()
        lines = content.splitlines()

    print(f"Total lines in main.py: {len(lines)}")
    
    # Match @app.get, @app.post, etc with either single or double quotes
    pattern = re.compile(r'^@app\.(get|post|put|delete|patch)\([\'"]([^\'"]+)[\'"]', re.MULTILINE)
    
    matches = list(pattern.finditer(content))
    print(f"Found {len(matches)} routes:")
    
    route_details = []
    for i, match in enumerate(matches):
        method = match.group(1)
        path = match.group(2)
        start_pos = match.start()
        
        # Calculate line number
        line_no = content.count('\n', 0, start_pos) + 1
        
        # Find the function name below the decorator
        func_name = "unknown"
        # Look at the lines immediately following the decorator to find 'def func_name('
        for offset in range(1, 10):
            if line_no - 1 + offset < len(lines):
                line_content = lines[line_no - 1 + offset]
                if 'def ' in line_content:
                    def_match = re.search(r'def\s+(\w+)\s*\(', line_content)
                    if def_match:
                        func_name = def_match.group(1)
                        break
        
        route_details.append({
            'method': method.upper(),
            'path': path,
            'line_no': line_no,
            'func_name': func_name,
            'start_pos': start_pos
        })
        
    for i, rd in enumerate(route_details):
        # Estimate end line
        if i + 1 < len(route_details):
            end_line = route_details[i+1]['line_no'] - 1
        else:
            end_line = len(lines)
        print(f"Route {i+1:02d}: {rd['method']:<6} {rd['path']:<50} | Function: {rd['func_name']:<30} | Lines {rd['line_no']} to {end_line}")

if __name__ == "__main__":
    analyze()
