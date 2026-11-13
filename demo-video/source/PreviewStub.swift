import AppKit
func drawDemo(_ ctx:CGContext,_ time:Double) {
 NSColor.white.setFill();NSBezierPath(rect:NSRect(x:0,y:0,width:1600,height:900)).fill()
 NSColor.systemGreen.setFill();NSBezierPath(roundedRect:NSRect(x:60,y:60,width:1480,height:720),xRadius:20,yRadius:20).fill()
 ("Project X • Creator campaigns" as NSString).draw(in:NSRect(x:100,y:100,width:1300,height:140),withAttributes:[.font:NSFont.systemFont(ofSize:60,weight:.bold),.foregroundColor:NSColor.white])
}
