import re

# Header.jsx
f = r'c:\Users\piyus\.gemini\antigravity\scratch\pixelforge\src\components\Canvas.Ai\src\components\Header.jsx'
with open(f, 'r', encoding='utf-8') as file:
    content = file.read()
content = content.replace("const { appStage, setShowApiKeyModal, apiKeys, reset } = useStore()", "const { appStage, reset } = useStore()")
content = content.replace("const hasKeys = apiKeys.gemini && apiKeys.groq", "const hasKeys = true")
with open(f, 'w', encoding='utf-8') as file:
    file.write(content)

# ChatBar.jsx
f2 = r'c:\Users\piyus\.gemini\antigravity\scratch\pixelforge\src\components\Canvas.Ai\src\components\ChatBar.jsx'
with open(f2, 'r', encoding='utf-8') as file:
    content2 = file.read()
content2 = content2.replace("    apiKeys,\n", "")
content2 = content2.replace("chatHistory, apiKeys }", "chatHistory }")
with open(f2, 'w', encoding='utf-8') as file:
    file.write(content2)

print("Done")
