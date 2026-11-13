import AppKit
import AVFoundation
import Foundation
let path=CommandLine.arguments[1]
let asset=AVURLAsset(url:URL(fileURLWithPath:path))
let v=asset.tracks(withMediaType:.video)
let a=asset.tracks(withMediaType:.audio)
print("Duration: \(CMTimeGetSeconds(asset.duration)) seconds")
for t in v {print("Video: \(t.naturalSize.width)x\(t.naturalSize.height), \(t.nominalFrameRate) fps; timeRange \(CMTimeGetSeconds(t.timeRange.duration))")}
for t in a {print("Audio: \(t.formatDescriptions); duration \(CMTimeGetSeconds(t.timeRange.duration))")}
let generator=AVAssetImageGenerator(asset:asset)
generator.appliesPreferredTrackTransform=true
generator.requestedTimeToleranceAfter = .zero
generator.requestedTimeToleranceBefore = .zero
let times:[Double]=[3,16,28,38,51,63,74,80,85]
let ctx=CGContext(data:nil,width:1920,height:1170,bitsPerComponent:8,bytesPerRow:1920*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.setFillColor(NSColor(calibratedWhite:0.12,alpha:1).cgColor);ctx.fill(CGRect(x:0,y:0,width:1920,height:1170))
for (i,t) in times.enumerated() {
    let frame=try generator.copyCGImage(at:CMTime(seconds:t,preferredTimescale:600),actualTime:nil)
    let image=NSBitmapImageRep(cgImage:frame)
    let p=URL(fileURLWithPath:path).deletingLastPathComponent().appendingPathComponent("qa-\(Int(t)).png")
    try image.representation(using:.png,properties:[:])!.write(to:p)
    let col=i%3;let row=i/3
    ctx.draw(frame,in:CGRect(x:col*640,y:(2-row)*390+20,width:640,height:360))
    print("Decoded frame at \(t)s")
}
let rep=NSBitmapImageRep(cgImage:ctx.makeImage()!)
try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:path).deletingLastPathComponent().appendingPathComponent("contact-sheet.png"))
