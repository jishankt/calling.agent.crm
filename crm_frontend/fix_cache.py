import os, re
root_dir = 'src/components'
pattern = re.compile(r'/naming-series-setup/([^\?]+)')
replacement = r'/naming-series-setup/\1?t='
count = 0
for subdir, _, files in os.walk(root_dir):
    for file in files:
        if file.endswith('.jsx'):
            path = os.path.join(subdir, file)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            new_content = pattern.sub(replacement, content)
            # Fix duplicate appends if any
            new_content = new_content.replace('?t=?t=', '?t=')
            if new_content != content:
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f'Updated {path}')
                count += 1
print(f'Total files updated: {count}')
