#!/bin/bash

# Array of files to process
files=(
  "src/components/ChatWindow.jsx"
  "src/components/Window.jsx"
  "src/components/Alert.jsx"
  "src/components/Terminal.jsx"
  "src/components/Portfolio/PortfolioHome.jsx"
  "src/components/FileWindow.jsx"
  "src/components/RecycleWindow.jsx"
  "src/components/PortfolioPage.jsx"
)

# Function to process each file
fix_imports() {
  local file=$1
  echo "Processing $file..."
  
  # macOS requires an empty string for -i
  if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' \
      -e 's|/Window/minimize.png|/Window/Minimize.png|g' \
      -e 's|/Window/maximize.png|/Window/Maximize.png|g' \
      -e 's|/Window/cross.png|/Window/Cross.png|g' \
      "$file"
  else
    sed -i \
      -e 's|/Window/minimize.png|/Window/Minimize.png|g' \
      -e 's|/Window/maximize.png|/Window/Maximize.png|g' \
      -e 's|/Window/cross.png|/Window/Cross.png|g' \
      "$file"
  fi
}

# Process each file
for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    fix_imports "$file"
  fi
done

echo "All imports have been updated to use correct case sensitivity!"