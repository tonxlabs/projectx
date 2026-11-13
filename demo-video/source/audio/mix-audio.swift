import Foundation
import AVFoundation

let audioRoot = "/Users/ksmkumar/projectx/demo-video/source/audio"
let rate = 32000.0
let length = 87.0
let count = AVAudioFrameCount(length * rate)
let format = AVAudioFormat(commonFormat: .pcmFormatFloat32, sampleRate: rate, channels: 2, interleaved: false)!
let mix = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: count)!
mix.frameLength = count
let samples = mix.floatChannelData!
for c in 0..<2 { samples[c].initialize(repeating: 0, count: Int(count)) }

struct Speech: Decodable { let file: String; let start: Double; let duration: Double; let text: String }
let speeches = try JSONDecoder().decode([Speech].self, from: Data(contentsOf: URL(fileURLWithPath:audioRoot+"/timing.json")))

func load(_ path: String) throws -> AVAudioPCMBuffer {
    let file = try AVAudioFile(forReading:URL(fileURLWithPath:path))
    let source = AVAudioPCMBuffer(pcmFormat:file.processingFormat, frameCapacity:AVAudioFrameCount(file.length))!
    try file.read(into:source)
    if source.format.sampleRate == rate && source.format.channelCount == 2 { return source }
    let converter = AVAudioConverter(from:source.format, to:format)!
    converter.sampleRateConverterQuality = AVAudioQuality.max.rawValue
    let capacity = AVAudioFrameCount(ceil(Double(source.frameLength) * rate / source.format.sampleRate)) + 4096
    let output = AVAudioPCMBuffer(pcmFormat:format, frameCapacity:capacity)!
    var supplied = false
    var error: NSError?
    let status = converter.convert(to:output, error:&error) { _, streamStatus in
        if supplied { streamStatus.pointee = .endOfStream; return nil }
        supplied = true
        streamStatus.pointee = .haveData
        return source
    }
    if let error = error { throw error }
    guard status != .error && output.frameLength > 0 else { throw NSError(domain:"audio-convert",code:1) }
    return output
}
func add(_ buffer:AVAudioPCMBuffer, _ start:Double) {
    let offset = Int((start*rate).rounded())
    let n = min(Int(buffer.frameLength),Int(count)-offset)
    let source = buffer.floatChannelData!
    for c in 0..<2 { for i in 0..<n { samples[c][offset+i] += source[c][i] } }
}
let ambient = try load(audioRoot+"/ambient.wav")
add(ambient,0)
var converted:[[String:Any]]=[]
for speech in speeches {
    let buffer = try load(speech.file)
    add(buffer,speech.start)
    converted.append(["file":speech.file,"start":speech.start,"source_duration":speech.duration,"converted_duration":Double(buffer.frameLength)/rate])
}
var rawPeak:Double=0
for c in 0..<2 { for i in 0..<Int(count) { rawPeak=max(rawPeak,Double(abs(samples[c][i]))) } }
let gain = min(1.0,0.94/max(0.000001,rawPeak))
if gain < 1 { for c in 0..<2 { for i in 0..<Int(count) { samples[c][i] *= Float(gain) } } }
var square:Double=0
var peak:Double=0
var clipCount=0
for c in 0..<2 { for i in 0..<Int(count) { let v=Double(samples[c][i]); square+=v*v; peak=max(peak,abs(v));if abs(v)>=1 {clipCount+=1} } }
func rms(_ buffer:AVAudioPCMBuffer, _ start:Double, _ duration:Double) -> Double {
    let a=max(0,Int(start*rate));let b=min(Int(buffer.frameLength),Int((start+duration)*rate))
    let s=buffer.floatChannelData!
    var squares=0.0
    for c in 0..<2 { for i in a..<b {let v=Double(s[c][i]);squares+=v*v} }
    return sqrt(squares/Double((b-a)*2))
}
var windows:[[String:Any]]=[]
for (index,speech) in speeches.enumerated() {
    let mixedRMS=rms(mix,speech.start,speech.duration)
    let musicRMS=rms(ambient,speech.start,speech.duration)*gain
    windows.append(["scene":index+1,"start":speech.start,"duration":speech.duration,"mixed_rms":mixedRMS,"music_only_rms":musicRMS,"mix_over_music_db":20*log10(mixedRMS/max(1e-10,musicRMS))])
}
let outURL=URL(fileURLWithPath:audioRoot+"/mix.wav")
do {
    let out = try AVAudioFile(forWriting:outURL, settings:[AVFormatIDKey:kAudioFormatLinearPCM,AVSampleRateKey:rate,AVNumberOfChannelsKey:2,AVLinearPCMBitDepthKey:16,AVLinearPCMIsFloatKey:false,AVLinearPCMIsBigEndianKey:false], commonFormat:.pcmFormatFloat32,interleaved:false)
    try out.write(from:mix)
}
let report:[String:Any] = ["file":outURL.path,"duration":length,"channels":2,"sample_rate":rate,"pcm_bits":16,"rms":sqrt(square/Double(Int(count)*2)),"peak":peak,"raw_peak_before_gain":rawPeak,"applied_gain":gain,"clipped_samples":clipCount,"narration_windows":windows,"converted_sources":converted]
let json=try JSONSerialization.data(withJSONObject:report,options:[.prettyPrinted,.sortedKeys])
try json.write(to:URL(fileURLWithPath:audioRoot+"/mix-validation.json"))
print(String(data:json,encoding:.utf8)!)
