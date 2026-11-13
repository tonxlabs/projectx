import Foundation
import AVFoundation
import CoreMedia

let root = "/Users/ksmkumar/projectx/demo-video/source/audio"
let path = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "/Users/ksmkumar/projectx/demo-video/output/Project-X-Product-Demo.mp4"
let asset = AVURLAsset(url:URL(fileURLWithPath:path))
let tracks = asset.tracks(withMediaType:.audio)
guard tracks.count == 1 else { throw NSError(domain:"Expected exactly one mixed audio track; found \(tracks.count)",code:1) }
struct Speech:Decodable { let file:String;let start:Double;let duration:Double;let text:String }
let speeches=try JSONDecoder().decode([Speech].self,from:Data(contentsOf:URL(fileURLWithPath:root+"/timing.json")))
let rate=32000.0
let reader=try AVAssetReader(asset:asset)
let output=AVAssetReaderTrackOutput(track:tracks[0],outputSettings:[AVFormatIDKey:kAudioFormatLinearPCM,AVSampleRateKey:rate,AVNumberOfChannelsKey:2,AVLinearPCMBitDepthKey:32,AVLinearPCMIsFloatKey:true,AVLinearPCMIsBigEndianKey:false,AVLinearPCMIsNonInterleaved:false])
reader.add(output)
guard reader.startReading() else {throw reader.error!}
var total=0
var square=0.0
var peak=0.0
var clipped=0
var first=Double.infinity
var last=0.0
var windowSquares=[Double](repeating:0,count:speeches.count)
var windowCounts=[Int](repeating:0,count:speeches.count)
while let sample=output.copyNextSampleBuffer() {
    guard let data=CMSampleBufferGetDataBuffer(sample) else {continue}
    let bytes=CMBlockBufferGetDataLength(data)
    var floats=[Float](repeating:0,count:bytes/MemoryLayout<Float>.size)
    let result=floats.withUnsafeMutableBytes {CMBlockBufferCopyDataBytes(data,atOffset:0,dataLength:bytes,destination:$0.baseAddress!)}
    guard result==kCMBlockBufferNoErr else {throw NSError(domain:"Decode buffer",code:Int(result))}
    let pts=CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sample))
    first=min(first,pts)
    last=max(last,pts+Double(floats.count/2)/rate)
    for (i,v0) in floats.enumerated() {
        let v=Double(v0);let a=abs(v);let s=v*v
        square+=s;peak=max(peak,a);total+=1;if a>=1{clipped+=1}
        let t=pts+Double(i/2)/rate
        for j in 0..<speeches.count where t>=speeches[j].start && t<speeches[j].start+speeches[j].duration {windowSquares[j]+=s;windowCounts[j]+=1}
    }
}
guard reader.status == .completed else {throw reader.error ?? NSError(domain:"Audio decode incomplete",code:1)}
let base=try JSONSerialization.jsonObject(with:Data(contentsOf:URL(fileURLWithPath:root+"/mix-validation.json"))) as! [String:Any]
let baseline=base["narration_windows"] as! [[String:Any]]
var windows:[[String:Any]]=[]
for i in 0..<speeches.count {
    let rms=sqrt(windowSquares[i]/Double(max(1,windowCounts[i])))
    let music=baseline[i]["music_only_rms"] as! Double
    windows.append(["scene":i+1,"start":speeches[i].start,"decoded_rms":rms,"music_only_rms":music,"mix_over_music_db":20*log10(max(1e-10,rms)/music)])
}
let seconds=CMTimeGetSeconds(asset.duration)
let passed=abs(seconds-87)<0.15 && first<0.15 && last>86.85 && clipped==0 && windows.allSatisfy {($0["mix_over_music_db"] as! Double)>10}
let report:[String:Any]=["file":path,"asset_duration":seconds,"audio_tracks":tracks.count,"audio_track_duration":CMTimeGetSeconds(tracks[0].timeRange.duration),"decoded_first_time":first,"decoded_last_time":last,"decoded_stereo_frames":total/2,"analysis_sample_rate":rate,"decoded_peak":peak,"decoded_rms":sqrt(square/Double(total)),"clipped_samples":clipped,"narration_windows":windows,"objective_checks_passed":passed,"scope":"Objective decoded audio analysis only; no subjective listening claim."]
let json=try JSONSerialization.data(withJSONObject:report,options:[.prettyPrinted,.sortedKeys])
try json.write(to:URL(fileURLWithPath:root+"/final-mp4-audio-validation.json"))
print(String(data:json,encoding:.utf8)!)
if !passed {exit(2)}
