import re

f = 'c:\\Users\\piyus\\.gemini\\antigravity\\scratch\\pixelforge\\src\\components\\Canvas.Ai\\src\\App.jsx'
with open(f, 'r', encoding='utf-8') as file:
    content = file.read()

# 1. Remove import
content = re.sub(r"import ApiKeyModal from '\./components/ApiKeyModal'\n", "", content)

# 2. ActivityBar settings button
settings_block = r"      \{\/\* Bottom — settings \*\/\}[\s\S]*?<\/div>"
content = re.sub(settings_block, "", content)

# 3. GeminiChat params
content = content.replace("isRefining, setIsRefining, apiKeys", "isRefining, setIsRefining")
content = content.replace("chatHistory, apiKeys })", "chatHistory })")

# 4. IDEApp params
content = content.replace("uploadedImage, appStage, showApiKeyModal, showExportModal,\n    setShowExportModal, setShowApiKeyModal,\n    generatedHtml, apiKeys, selectedVibe, isGenerating,", "uploadedImage, appStage, showExportModal,\n    setShowExportModal,\n    generatedHtml, selectedVibe, isGenerating,")

# 5. handlePanelChange
content = content.replace("if (id === 'settings') { setShowApiKeyModal(true); return }\n    ", "")

# 6. handleForge
content = content.replace("if (!apiKeys.gemini || !apiKeys.groq) { setShowApiKeyModal(true); return }\n    ", "")
content = content.replace("      apiKeys,\n", "")

# 7. hasKeys
content = re.sub(r"  const hasKeys = apiKeys\.gemini && apiKeys\.groq\n*", "", content)
content = re.sub(r"          \{hasKeys && \([\s\S]*?\}\)\n", "", content)

with open(f, 'w', encoding='utf-8') as file:
    file.write(content)

print("Replaced!")
