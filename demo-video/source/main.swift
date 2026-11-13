import AppKit
import AVFoundation
import CoreVideo
import Foundation

let projectRoot = "/Users/ksmkumar/projectx/demo-video"
let width = 1920
let height = 1080
let fps: Int32 = 30
let duration = 87.0
struct Speech: Decodable { let file: String; let start: Double; let duration: Double; let text: String }
let speechURL = URL(fileURLWithPath: projectRoot + "/source/audio/timing.json")
let speeches = (try? JSONDecoder().decode([Speech].self, from: Data(contentsOf: speechURL))) ?? []
struct Caption { let start: Double; let end: Double; let text: String }
var captions: [Caption] = []
for speech in speeches {
    let words = speech.text.split(separator: " ").map(String.init)
    var chunks: [[String]] = []; var chunk: [String] = []
    for word in words {
        chunk.append(word)
        if chunk.count >= 12 || (chunk.count >= 5 && (word.hasSuffix(".") || word.hasSuffix(","))) {
            chunks.append(chunk); chunk = []
        }
    }
    if !chunk.isEmpty { chunks.append(chunk) }
    var wordPosition = 0
    for wordsInChunk in chunks {
        let start = speech.start + speech.duration * Double(wordPosition) / Double(words.count)
        wordPosition += wordsInChunk.count
        let end = speech.start + speech.duration * Double(wordPosition) / Double(words.count)
        captions.append(Caption(start:start, end:end, text:wordsInChunk.joined(separator:" ")))
    }
}
func drawFrame(_ ctx: CGContext, _ time: Double) {
    ctx.saveGState()
    ctx.translateBy(x: 0, y: CGFloat(height))
    ctx.scaleBy(x: CGFloat(width)/1600, y: -CGFloat(height)/900)
    let gc = NSGraphicsContext(cgContext: ctx, flipped: true)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = gc
    drawDemo(ctx, time)
    if let c = captions.first(where: {time >= $0.start && time < $0.end}) {
        let style = NSMutableParagraphStyle(); style.alignment = .center; style.lineSpacing = 4
        let attrs: [NSAttributedString.Key:Any] = [.font:NSFont.systemFont(ofSize:24,weight:.medium),.foregroundColor:NSColor(calibratedRed:0.14,green:0.20,blue:0.19,alpha:1),.paragraphStyle:style]
        let textRect = NSRect(x:130,y:826,width:1340,height:62)
        NSColor(calibratedRed:0.975,green:0.972,blue:0.955,alpha:0.98).setFill()
        NSBezierPath(roundedRect:NSRect(x:104,y:814,width:1392,height:72),xRadius:16,yRadius:16).fill()
        (c.text as NSString).draw(in:textRect,withAttributes:attrs)
    }
    ctx.setFillColor(NSColor(calibratedRed:0.15,green:0.54,blue:0.43,alpha:0.85).cgColor)
    ctx.fill(CGRect(x:0,y:896,width:1600 * time/duration,height:4))
    let fade = max(0, 1-time/0.7) + max(0,(time-(duration-0.7))/0.7)
    if fade > 0 { ctx.setFillColor(NSColor(calibratedWhite:0.045,alpha:min(1,fade)).cgColor);ctx.fill(CGRect(x:0,y:0,width:1600,height:900)) }
    NSGraphicsContext.restoreGraphicsState()
    ctx.restoreGState()
}
func bitmap() -> CGContext {
    CGContext(data:nil,width:width,height:height,bitsPerComponent:8,bytesPerRow:width*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
}
func savePreview(_ time: Double, _ path: String) throws {
    let ctx = bitmap(); drawFrame(ctx,time)
    let rep = NSBitmapImageRep(cgImage:ctx.makeImage()!)
    try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:path))
    print("Preview: \(path)")
}
func writeCaptions() throws {
    func stamp(_ t:Double) -> String { let n=Int(t*1000); return String(format:"%02d:%02d:%02d,%03d",n/3600000,(n/60000)%60,(n/1000)%60,n%1000) }
    let body = captions.enumerated().map {i,c in "\(i+1)\n\(stamp(c.start)) --> \(stamp(c.end))\n\(c.text)\n"}.joined(separator:"\n")
    try body.write(toFile:projectRoot+"/output/Project-X-Demo-Captions.srt",atomically:true,encoding:.utf8)
}
func renderVideo() throws {
    let out = URL(fileURLWithPath:projectRoot+"/output/demo-silent.mp4")
    if FileManager.default.fileExists(atPath:out.path) {try FileManager.default.removeItem(at:out)}
    let writer = try AVAssetWriter(outputURL:out,fileType:.mp4)
    let settings: [String:Any] = [AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:width,AVVideoHeightKey:height,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:7_500_000,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:60]]
    let input = AVAssetWriterInput(mediaType:.video,outputSettings:settings)
    input.expectsMediaDataInRealTime = false
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:input,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:width,kCVPixelBufferHeightKey as String:height,kCVPixelBufferCGImageCompatibilityKey as String:true,kCVPixelBufferCGBitmapContextCompatibilityKey as String:true])
    writer.add(input)
    guard writer.startWriting() else { throw writer.error! }
    writer.startSession(atSourceTime:.zero)
    let total = Int(duration*Double(fps))
    for index in 0..<total {
        while !input.isReadyForMoreMediaData { if writer.status == .failed {throw writer.error!}; usleep(1000) }
        try autoreleasepool {
            var buffer:CVPixelBuffer?
            let status = CVPixelBufferPoolCreatePixelBuffer(nil,adaptor.pixelBufferPool!,&buffer)
            guard status == kCVReturnSuccess, let pixelBuffer=buffer else {throw NSError(domain:"pixelbuffer",code:Int(status))}
            CVPixelBufferLockBaseAddress(pixelBuffer,[])
            let ctx = CGContext(data:CVPixelBufferGetBaseAddress(pixelBuffer),width:width,height:height,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(pixelBuffer),space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue)!
            drawFrame(ctx,Double(index)/Double(fps))
            CVPixelBufferUnlockBaseAddress(pixelBuffer,[])
            guard adaptor.append(pixelBuffer,withPresentationTime:CMTime(value:Int64(index),timescale:fps)) else {throw writer.error ?? NSError(domain:"append",code:1)}
        }
        if index % 300 == 0 {print("Rendered \(index)/\(total) frames"); fflush(stdout)}
    }
    input.markAsFinished();writer.endSession(atSourceTime:CMTime(seconds:duration,preferredTimescale:600))
    let semaphore = DispatchSemaphore(value:0)
    writer.finishWriting {semaphore.signal()};semaphore.wait()
    guard writer.status == .completed else {throw writer.error ?? NSError(domain:"finish",code:1)}
    print("Silent video complete")
}
func composeAudio() throws {
    let video = AVURLAsset(url:URL(fileURLWithPath:projectRoot+"/output/demo-silent.mp4"))
    let composition = AVMutableComposition()
    let vt=composition.addMutableTrack(withMediaType:.video,preferredTrackID:kCMPersistentTrackID_Invalid)!
    try vt.insertTimeRange(CMTimeRange(start:.zero,duration:CMTime(seconds:duration,preferredTimescale:600)),of:video.tracks(withMediaType:.video)[0],at:.zero)
    let mixURL=URL(fileURLWithPath:projectRoot+"/source/audio/mix.wav")
    let mixedAudio=AVURLAsset(url:mixURL)
    guard let mixedTrack=mixedAudio.tracks(withMediaType:.audio).first else { throw NSError(domain:"Missing audio mix",code:1) }
    let audioTrack=composition.addMutableTrack(withMediaType:.audio,preferredTrackID:kCMPersistentTrackID_Invalid)!
    try audioTrack.insertTimeRange(CMTimeRange(start:.zero,duration:CMTime(seconds:duration,preferredTimescale:600)),of:mixedTrack,at:.zero)
    let output=URL(fileURLWithPath:projectRoot+"/output/Project-X-Product-Demo.mp4")
    if FileManager.default.fileExists(atPath:output.path) {try FileManager.default.removeItem(at:output)}
    let exporter=AVAssetExportSession(asset:composition,presetName:AVAssetExportPresetHighestQuality)!
    exporter.outputURL=output;exporter.outputFileType = .mp4;exporter.shouldOptimizeForNetworkUse=true
    let semaphore=DispatchSemaphore(value:0);exporter.exportAsynchronously{semaphore.signal()};semaphore.wait()
    guard exporter.status == .completed else {throw exporter.error ?? NSError(domain:"export",code:1)}
    print("Final video: \(output.path)")
}
let args=CommandLine.arguments
if args.count > 1 && args[1] == "--preview" {
    try savePreview(Double(args[2])!,args[3])
} else if args.count > 1 && args[1] == "--compose" {
    try composeAudio();try writeCaptions()
} else {
    try renderVideo();try composeAudio();try writeCaptions()
}
