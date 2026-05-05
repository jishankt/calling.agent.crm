import os
import re

def restore_slashes(directory):
    # Pattern 1: .../resource${var}
    p1 = re.compile(r'(\$\{API_BASE_URL\}/[a-zA-Z0-9_-]+)(\$\{)')
    
    # Pattern 2: ...}${var}
    p2 = re.compile(r'(\$\{API_BASE_URL\}/.*?})(\$\{)')
    
    # Pattern 3: .../resource(details|attachments|tasks|events|all|bulk)
    p3 = re.compile(r'(\$\{API_BASE_URL\}/[a-zA-Z0-9_-]+)(details|attachments|tasks|events|all|bulk)')
    
    # Pattern 4: ...}(details|attachments|tasks|events|all|bulk)
    p4 = re.compile(r'(\$\{API_BASE_URL\}/.*?\})(details|attachments|tasks|events|all|bulk)')

    # Pattern 5: resourceName${var} (e.g. Lead${id})
    p5 = re.compile(r'(\$\{API_BASE_URL\}/.*?/[a-zA-Z0-9_-]+)(\$\{)')

    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith(('.jsx', '.js')):
                path = os.path.join(root, file)
                with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                    content = f.read()
                
                new_content = content
                # Apply replacements multiple times in case of chain
                for _ in range(3):
                    new_content = p1.sub(r'\1/\2', new_content)
                    new_content = p2.sub(r'\1/\2', new_content)
                    new_content = p3.sub(r'\1/\2', new_content)
                    new_content = p4.sub(r'\1/\2', new_content)
                    new_content = p5.sub(r'\1/\2', new_content)
                
                if new_content != content:
                    with open(path, 'w', encoding='utf-8') as f:
                        f.write(new_content)
                    print(f"Restored slashes: {path}")

if __name__ == "__main__":
    restore_slashes('src')
