# Module 6: Multi-Modal Content and Artifacts

## Learning Objectives

By the end of this module, you will:
- Support multiple content types (text, JSON, images, files)
- Handle file uploads and downloads
- Create and manage artifacts
- Implement content negotiation
- Work with binary data

## Content Types

A2A supports various content types:

- **text**: Plain text or markdown
- **json**: Structured JSON data
- **image**: Images (PNG, JPEG, etc.)
- **file**: Generic files
- **audio**: Audio files
- **video**: Video files

## Message Parts

Messages can contain multiple parts with different types:

```javascript
const message = createMessage({
  id: 'msg-1',
  role: MessageRole.USER,
  parts: [
    createMessagePart({
      type: 'text',
      content: 'Analyze this image'
    }),
    createMessagePart({
      type: 'image',
      content: imageBuffer,
      metadata: { format: 'png', width: 800, height: 600 }
    })
  ]
});
```

## Artifacts

Artifacts are outputs from tasks. They can be:
- **Inline**: Small content embedded in response
- **External**: Large files referenced by URL

### Artifact Storage

```javascript
const artifact = createArtifact({
  id: 'art-1',
  type: 'file',
  url: 'https://storage.example.com/files/report.pdf',
  metadata: {
    filename: 'report.pdf',
    size: 1024000,
    mime_type: 'application/pdf'
  }
});
```

## File Handling

### Upload

```javascript
import multer from 'multer';
const upload = multer({ dest: 'uploads/' });

app.post('/upload', upload.single('file'), (req, res) => {
  const file = req.file;
  
  // Create artifact
  const artifact = createArtifact({
    id: uuidv4(),
    type: 'file',
    url: `https://server.com/files/${file.filename}`,
    metadata: { filename: file.originalname }
  });
  
  res.json(artifact);
});
```

### Download

```javascript
app.get('/artifacts/:artifact_id', (req, res) => {
  const artifact = getArtifactById(req.params.artifact_id);
  
  if (artifact.url) {
    return res.redirect(artifact.url);
  } else if (artifact.content) {
    return res.send(artifact.content);
  }
  
  res.status(404).json({ error: 'Artifact not found' });
});
```

## Content Negotiation

Clients can specify preferred content types:

```javascript
headers = {
    "Accept": "application/json, image/png, */*"
}
```

## Code Examples

Ready-to-run examples in `examples/`:
- `multimodal-agent-server.js` - Server handling text, JSON, and file content
- `multimodal-agent-client.js` - Client demonstrating different content types

### Running the Examples

```bash
# Terminal 1: Start the server
cd modules/06-multimodal/examples
node multimodal-agent-server.js

# Terminal 2: Run the client
node multimodal-agent-client.js
```

The server runs on port 3004 and demonstrates:
- Multiple content type handling
- File uploads and downloads
- Artifact creation and management

## Exercises

### Exercise 6.1: Image Processing Agent
Create an agent that:
- Accepts images
- Processes them (resize, filter, etc.)
- Returns processed images as artifacts

### Exercise 6.2: Document Generator
Create an agent that:
- Accepts text and data
- Generates PDF documents
- Returns PDF as artifact

### Exercise 6.3: Multi-Part Messages
Implement message handling with:
- Text + JSON parts
- Text + Image parts
- Multiple file parts

## Next Steps

Proceed to Module 7 to learn about advanced security and trust!
