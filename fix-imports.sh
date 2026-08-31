#!/bin/bash

# Function to process each file
fix_imports() {
    local file=$1
    echo "Processing $file..."
    
    # Use sed to replace /src/ with ../ in import statements
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS requires an empty string for -i
        sed -i '' 's|from "/src/|from "../|g' "$file"
    else
        # Linux version
        sed -i 's|from "/src/|from "../|g' "$file"
    fi
}

# Process all JavaScript and TypeScript files in the components directory
for file in src/components/*.jsx src/components/*.tsx; do
    if [ -f "$file" ]; then
        fix_imports "$file"
    fi
done

echo "Import paths have been updated!"