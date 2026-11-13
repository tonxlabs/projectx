import AppKit
import CoreGraphics

private let pxBg = NSColor(srgbRed: 0.956, green: 0.949, blue: 0.929, alpha: 1)
private let pxInk = NSColor(srgbRed: 0.082, green: 0.165, blue: 0.153, alpha: 1)
private let pxMuted = NSColor(srgbRed: 0.43, green: 0.49, blue: 0.46, alpha: 1)
private let pxGreen = NSColor(srgbRed: 0.035, green: 0.43, blue: 0.32, alpha: 1)
private let pxMint = NSColor(srgbRed: 0.88, green: 0.94, blue: 0.89, alpha: 1)
private let pxLine = NSColor(srgbRed: 0.88, green: 0.90, blue: 0.87, alpha: 1)
private let pxPeach = NSColor(srgbRed: 0.94, green: 0.73, blue: 0.62, alpha: 1)
private let pxGold = NSColor(srgbRed: 0.79, green: 0.49, blue: 0.21, alpha: 1)
private let pxWhite = NSColor.white

private func pxEase(_ x: Double) -> Double { let q = min(1, max(0, x)); return q*q*(3-2*q) }
private func pxR(_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ h: CGFloat,_ color: NSColor,_ radius: CGFloat = 16) {
    color.setFill(); NSBezierPath(roundedRect: NSRect(x:x,y:y,width:w,height:h), xRadius:radius,yRadius:radius).fill()
}
private func pxStroke(_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ h: CGFloat,_ color: NSColor,_ radius: CGFloat = 16,_ line: CGFloat = 1) {
    color.setStroke(); let p = NSBezierPath(roundedRect:NSRect(x:x,y:y,width:w,height:h),xRadius:radius,yRadius:radius); p.lineWidth=line; p.stroke()
}
private func pxText(_ str: String,_ x: CGFloat,_ y: CGFloat,_ size: CGFloat = 20,_ color: NSColor = pxInk,_ weight: NSFont.Weight = .regular,_ width: CGFloat = 1000,_ height: CGFloat = 100) {
    let style = NSMutableParagraphStyle(); style.lineBreakMode = .byWordWrapping; style.lineSpacing = 3
    (str as NSString).draw(in:NSRect(x:x,y:y,width:width,height:height),withAttributes:[.font:NSFont.systemFont(ofSize:size,weight:weight),.foregroundColor:color,.paragraphStyle:style])
}
private func pxLineDraw(_ x1: CGFloat,_ y1: CGFloat,_ x2: CGFloat,_ y2: CGFloat,_ col: NSColor = pxLine,_ w: CGFloat = 1) {
    col.setStroke(); let p = NSBezierPath(); p.move(to:NSPoint(x:x1,y:y1)); p.line(to:NSPoint(x:x2,y:y2)); p.lineWidth=w; p.stroke()
}
private func pxCircle(_ x: CGFloat,_ y: CGFloat,_ radius: CGFloat,_ color: NSColor) {
    color.setFill(); NSBezierPath(ovalIn:NSRect(x:x-radius,y:y-radius,width:radius*2,height:radius*2)).fill()
}
private func pxCheck(_ x: CGFloat,_ y: CGFloat,_ scale: CGFloat = 1,_ color: NSColor = pxGreen) {
    let p=NSBezierPath(); p.move(to:NSPoint(x:x,y:y+6*scale)); p.line(to:NSPoint(x:x+5*scale,y:y+11*scale)); p.line(to:NSPoint(x:x+15*scale,y:y)); p.lineWidth=2.5*scale; p.lineCapStyle = .round; p.lineJoinStyle = .round; color.setStroke(); p.stroke()
}
private func pxArrow(_ x: CGFloat,_ y: CGFloat,_ color: NSColor = pxWhite) {
    pxLineDraw(x,y+7,x+20,y+7,color,2); pxLineDraw(x+13,y,x+20,y+7,color,2); pxLineDraw(x+13,y+14,x+20,y+7,color,2)
}
private func pxPill(_ str: String,_ x: CGFloat,_ y: CGFloat,_ width: CGFloat,_ bg: NSColor = pxMint,_ color: NSColor = pxGreen) {
    pxR(x,y,width,32,bg,16); pxText(str,x+13,y+6,14,color,.semibold,width-20,24)
}
private func pxButton(_ str: String,_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ primary: Bool = true) {
    pxR(x,y,w,48,primary ? pxGreen : pxWhite,10); if !primary { pxStroke(x,y,w,48,pxLine,10) }
    pxText(str,x+20,y+12,18,primary ? pxWhite : pxInk,.semibold,w-30,30)
}
private func pxLogo(_ x: CGFloat,_ y: CGFloat,_ scale: CGFloat = 1,_ color: NSColor = pxGreen) {
    pxR(x,y,38*scale,38*scale,color,10*scale)
    let white = NSColor.white
    pxLineDraw(x+10*scale,y+11*scale,x+28*scale,y+27*scale,white,3*scale)
    pxLineDraw(x+28*scale,y+11*scale,x+10*scale,y+27*scale,white,3*scale)
}
private func pxCursor(_ ctx: CGContext,_ x: CGFloat,_ y: CGFloat,_ click: Double = -1) {
    if click >= 0 && click < 0.7 { let p=CGFloat(click/0.7); pxCircle(x,y,13+p*20,pxGreen.withAlphaComponent(0.16*(1-p))); pxStroke(x-13-p*20,y-13-p*20,26+p*40,26+p*40,pxGreen.withAlphaComponent(0.5*(1-p)),30,2) }
    ctx.saveGState(); ctx.translateBy(x:x,y:y)
    let p=NSBezierPath(); p.move(to:.zero); p.line(to:NSPoint(x:1,y:27)); p.line(to:NSPoint(x:8,y:20)); p.line(to:NSPoint(x:15,y:34)); p.line(to:NSPoint(x:22,y:30)); p.line(to:NSPoint(x:15,y:17)); p.line(to:NSPoint(x:25,y:16)); p.close(); pxInk.setFill(); p.fill(); pxWhite.setStroke(); p.lineWidth=2;p.stroke();ctx.restoreGState()
}
private func pxMoveCursor(_ ctx: CGContext,_ t: Double,_ start: Double,_ end: Double,_ x1: CGFloat,_ y1: CGFloat,_ x2: CGFloat,_ y2: CGFloat) {
    let a=CGFloat(pxEase((t-start)/(end-start))); pxCursor(ctx,x1+(x2-x1)*a,y1+(y2-y1)*a,t-end)
}
private func pxTitle(_ kicker: String,_ title: String,_ subtitle: String) {
    pxText(kicker.uppercased(),60,25,13,pxGreen,.bold,1000,24)
    pxText(title,58,50,39,pxInk,.semibold,1370,55)
    pxText(subtitle,60,107,19,pxMuted,.regular,1370,35)
}
private func pxTopLabel() { pxPill("Product concept · Demo data",1301,28,239,pxWhite,pxMuted) }
private func pxIcon(_ kind: Int,_ x: CGFloat,_ y: CGFloat,_ color: NSColor) {
    if kind == 0 { for row in 0..<2 { for col in 0..<2 { pxR(x+CGFloat(col)*10,y+CGFloat(row)*10,7,7,color,2) } } }
    else if kind == 1 { pxStroke(x,y,18,17,color,3,1.7); pxLineDraw(x+4,y+6,x+14,y+6,color,1.7);pxLineDraw(x+4,y+11,x+11,y+11,color,1.7) }
    else if kind == 2 { pxCircle(x+9,y+4,4,color); pxR(x+2,y+11,14,8,color,5) }
    else if kind == 3 { pxStroke(x,y,18,18,color,4,1.7);pxCheck(x+4,y+5,0.65,color) }
    else if kind == 4 { pxStroke(x,y,18,18,color,3,1.7);pxLineDraw(x+5,y+12,x+8,y+7,color,1.7);pxLineDraw(x+8,y+7,x+13,y+13,color,1.7) }
    else if kind == 5 { pxStroke(x,y,19,15,color,3,1.7);pxLineDraw(x+1,y+5,x+18,y+5,color,1.7) }
    else { pxR(x,y+11,4,8,color,1);pxR(x+7,y+6,4,13,color,1);pxR(x+14,y,4,19,color,1) }
}
private func pxShell(_ active: Int,_ screen: String,_ role: String = "Brand workspace") {
    pxR(55,160,1490,620,pxWhite,22)
    pxR(55,160,225,620,pxInk,22);pxR(252,160,28,620,pxInk,0)
    pxLogo(82,185,0.85,NSColor(srgbRed:0.23,green:0.56,blue:0.43,alpha:1));pxText("Project X",126,187,24,pxWhite,.semibold,140,40)
    pxR(76,243,183,64,NSColor.white.withAlphaComponent(0.08),10);pxText("AR",90,258,18,pxPeach,.bold,40,30);pxText("Aroha Studio",130,252,17,pxWhite,.semibold,130,28);pxText("India · Brand",130,276,12,NSColor.white.withAlphaComponent(0.5),.regular,130,24)
    let names=["Overview","Campaigns","Creators","Reviews","Content library","Payments","Reports"]
    for (i,n) in names.enumerated() { let y:CGFloat=334+CGFloat(i)*49; if i==active {pxR(76,y-7,183,42,NSColor(srgbRed:0.19,green:0.33,blue:0.28,alpha:1),9)};let c = i==active ? pxWhite : NSColor.white.withAlphaComponent(0.58);pxIcon(i,91,y+3,c);pxText(n,124,y,16,c,i==active ? .semibold : .regular,138,30) }
    pxLineDraw(80,706,252,706,NSColor.white.withAlphaComponent(0.13));pxCircle(98,742,15,pxPeach);pxText("M",92,733,15,pxInk,.semibold,25,24);pxText(role == "Finance workspace" ? "Mira · Finance" : "Mira · Marketer",124,731,14,pxWhite,.medium,132,24)
    pxText(screen,310,184,17,pxMuted,.medium,600,35);pxPill(role,1276,183,165,pxBg,pxMuted);pxCircle(1480,200,17,pxMint);pxText("M",1473,189,17,pxGreen,.semibold,24,30)
    pxLineDraw(280,234,1545,234)
}
private func pxBottle(_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ h: CGFloat,_ col: NSColor = pxPeach,_ angle: CGFloat = 0) {
    guard let cg=NSGraphicsContext.current?.cgContext else{return}; cg.saveGState();cg.translateBy(x:x+w/2,y:y+h/2);cg.rotate(by:angle);cg.translateBy(x:-w/2,y:-h/2)
    pxR(w*0.29,0,w*0.42,h*0.19,pxInk,5);pxR(0,h*0.15,w,h*0.85,col,w*0.19);pxR(w*0.12,h*0.4,w*0.76,h*0.39,pxWhite.withAlphaComponent(0.83),3)
    if w >= 50 {
        pxText("AROHA",w*0.2,h*0.45,w*0.12,pxInk,.bold,w*0.7,30)
        pxText("EVERYDAY",w*0.2,h*0.62,w*0.065,pxInk,.medium,w*0.7,20)
    } else { pxLineDraw(w*0.24,h*0.49,w*0.74,h*0.49,pxInk.withAlphaComponent(0.7),1.5) }
    pxLineDraw(w*0.22,h*0.58,w*0.77,h*0.58,pxInk.withAlphaComponent(0.3));cg.restoreGState()
}
private func pxProductArt(_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ h: CGFloat,_ variant: Int = 0,_ motion: Double = 0) {
    let bg = variant==1 ? pxMint : variant==2 ? NSColor(srgbRed:0.92,green:0.87,blue:0.78,alpha:1) : NSColor(srgbRed:0.98,green:0.86,blue:0.76,alpha:1)
    pxR(x,y,w,h,bg,15);pxCircle(x+w*0.73,y+h*0.34,min(w,h)*0.27,pxWhite.withAlphaComponent(0.34))
    pxR(x+w*0.13,y+h*0.77,w*0.72,h*0.1,pxInk.withAlphaComponent(0.07),min(w,h)*0.04)
    let drift = CGFloat(sin(motion*0.7))*3
    pxBottle(x+w*0.25,y+h*0.21+drift,w*0.3,h*0.63,variant==1 ? NSColor(srgbRed:0.61,green:0.75,blue:0.64,alpha:1) : pxPeach,-0.08)
    pxBottle(x+w*0.56,y+h*0.36-drift,w*0.21,h*0.48,NSColor(srgbRed:0.96,green:0.92,blue:0.83,alpha:1),0.1)
}
private func pxAvatar(_ x: CGFloat,_ y: CGFloat,_ r: CGFloat,_ variant: Int = 0) {
    let back = variant==1 ? pxPeach : variant==2 ? NSColor(srgbRed:0.81,green:0.84,blue:0.93,alpha:1) : pxMint
    pxCircle(x,y,r,back)
    let cg = NSGraphicsContext.current!.cgContext; cg.saveGState();cg.addEllipse(in:CGRect(x:x-r,y:y-r,width:r*2,height:r*2));cg.clip()
    let skin = variant==1 ? NSColor(srgbRed:0.64,green:0.39,blue:0.26,alpha:1) : NSColor(srgbRed:0.74,green:0.47,blue:0.32,alpha:1)
    pxCircle(x,y-r*0.1,r*0.52,pxInk);pxR(x-r*0.54,y-r*0.04,r*1.08,r*0.81,pxInk,r*0.3)
    pxCircle(x,y+r*1.02,r*0.82,variant==2 ? pxPeach : pxGreen);pxR(x-r*0.13,y+r*0.30,r*0.26,r*0.36,skin,r*0.09)
    pxCircle(x,y, r*0.35,skin);pxCircle(x-r*0.12,y-r*0.02,r*0.025,pxInk);pxCircle(x+r*0.12,y-r*0.02,r*0.025,pxInk)
    pxLineDraw(x-r*0.08,y+r*0.14,x+r*0.08,y+r*0.14,pxInk,r*0.025);cg.restoreGState()
}
private func pxField(_ label: String,_ value: String,_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ active: Bool = false) {
    pxText(label,x,y,15,pxMuted,.medium,w,25);pxR(x,y+29,w,51,pxWhite,9);pxStroke(x,y+29,w,51,active ? pxGreen : pxLine,9,active ? 1.6:1);pxText(value,x+15,y+42,20,pxInk,.medium,w-25,32)
}
private func pxTyping(_ str: String,_ t: Double,_ begin: Double,_ duration: Double) -> String {
    String(str.prefix(Int(Double(str.count)*min(1,max(0,(t-begin)/duration)))))
}

private func pxIntro(_ ctx: CGContext,_ t: Double) {
    pxText("A FUTURE PRODUCT EXPERIENCE",65,42,14,pxGreen,.bold,900,30)
    pxLogo(68,222,1.45);pxText("Project X",138,224,42,pxInk,.semibold,600,70)
    pxText("Creator campaigns,\nconnected.",62,316,67,pxInk,.semibold,760,170)
    pxText("From a clear brief to content you can use.\nOne shared place to make it happen.",67,509,25,pxMuted,.regular,680,100)
    pxPill("BRANDS",68,641,109,pxMint,pxGreen);pxPill("CREATORS",189,641,125,pxWhite,pxMuted);pxPill("GOOD WORK",326,641,145,pxWhite,pxMuted)
    let floatY=CGFloat(sin(t*0.75)*5)
    pxR(833,222+floatY,650,433,pxWhite,23);pxLogo(856,244+floatY,0.68);pxText("Aroha Studio",897,246+floatY,19,pxInk,.semibold,300,34);pxPill("Campaign active",1296,246+floatY,160)
    pxText("Everyday Essentials",858,303+floatY,29,pxInk,.semibold,590,44);pxText("A clear brief. A shared creative vision.",859,348+floatY,18,pxMuted,.regular,590,33)
    pxProductArt(859,402+floatY,218,219);pxR(1101,403+floatY,354,86,pxBg,13);pxAvatar(1140,444+floatY,25);pxText("Ananya Rao",1180,418+floatY,20,pxInk,.semibold,260,30);pxText("Creator · Assignment accepted",1180,450+floatY,15,pxMuted,.regular,265,25)
    pxR(1101,506+floatY,354,115,pxMint,13);pxCircle(1133,538+floatY,13,pxGreen);pxCheck(1126,532+floatY,0.85,pxWhite);pxText("Ready for your review",1158,524+floatY,20,pxInk,.semibold,280,34);pxText("Every version, every decision,\nin one place.",1122,564+floatY,16,pxMuted,.regular,310,52)
    pxR(945,674-floatY,451,70,pxInk,14);pxText("Brief  →  Create  →  Review  →  Use",969,697-floatY,19,pxWhite,.medium,415,35)
}

private func pxBrief(_ ctx: CGContext,_ t: Double) {
    pxTitle("01 / Set the direction","A better campaign starts with a clear brief.","Define the work, agree on the terms, and give everyone a shared starting point.")
    pxShell(1,"Campaigns  /  New campaign")
    pxText("Create your campaign",318,258,29,pxInk,.semibold,700,42);pxPill(t>8.8 ? "Brief published" : "Draft",1340,259,162,t>8.8 ? pxMint:pxBg,t>8.8 ? pxGreen:pxMuted)
    pxField("CAMPAIGN NAME",pxTyping("Everyday Essentials",t,0.8,2.4),319,324,704,t<3.8)
    pxField("DELIVERABLES",t>3 ? "2 vertical videos · 15–30 seconds" : "",319,423,704)
    pxField("GROSS FEE / VIDEO",t>4.1 ? "₹8,000" : "",319,522,218)
    pxField("FIRST DRAFT DUE",t>4.5 ? "18 Nov · 6 PM IST" : "",558,522,226)
    pxField("REVISIONS",t>4.9 ? "1 included round" : "",805,522,218)
    pxR(319,634,704,61,pxMint,11);pxCheck(338,656,1);pxText("Usage, deadlines, and payment terms included",366,652,19,pxGreen,.medium,630,34)
    pxButton(t>8.8 ? "Published" : "Publish brief",825,714,198);if t>8.8 {pxCheck(981,730,0.8,pxWhite)}
    pxR(1060,326,439,370,pxBg,16);pxProductArt(1081,347,397,179)
    pxText("Everyday Essentials",1084,548,26,pxInk,.semibold,382,44);pxText("2 videos · ₹16,000 gross total",1084,590,18,pxMuted,.regular,382,32)
    pxPill("India",1084,640,73,pxWhite,pxMuted);pxPill("Instagram organic",1166,640,184,pxWhite,pxMuted)
    if t<4 {pxCursor(ctx,760,371)} else {pxMoveCursor(ctx,t,6.7,8.8,761,371,930,736)}
}

private func pxCreatorCard(_ x: CGFloat,_ name: String,_ city: String,_ lang: String,_ variant: Int,_ invited: Bool = false) {
    pxR(x,390,362,338,pxWhite,16);pxStroke(x,390,362,338,pxLine,16)
    pxAvatar(x+63,449,36,variant);pxText(name,x+115,420,23,pxInk,.semibold,227,38);pxText(city,x+115,458,16,pxMuted,.regular,225,30)
    pxPill("Lifestyle",x+25,505,105,pxBg,pxMuted);pxPill(lang,x+140,505,196,pxBg,pxMuted)
    pxText("Short-form storytelling",x+25,557,19,pxInk,.medium,310,33);pxText("Portfolio · Rates · Availability",x+25,593,16,pxMuted,.regular,310,30)
    pxButton(invited ? "Invitation sent" : "View & invite",x+25,655,312,invited)
}
private func pxDiscovery(_ ctx: CGContext,_ t: Double) {
    pxTitle("02 / Find your collaborators","The right creators. The same shared vision.","Discover by language, content style, and availability—then agree on the exact scope.")
    pxShell(2,"Creators  /  Discover")
    pxText("Find your next collaborator",318,257,29,pxInk,.semibold,850,44);pxText("Curated for your campaign",318,301,17,pxMuted,.regular,800,32)
    pxPill("India",320,340,83,pxBg,pxMuted);pxPill("Lifestyle",413,340,112,pxBg,pxMuted);pxPill("English + Hindi",535,340,168,pxMint,pxGreen);pxPill("Available now",714,340,157,pxBg,pxMuted)
    pxCreatorCard(320,"Ananya Rao","Bengaluru, India","English + Hindi",0,t>5.0)
    pxCreatorCard(726,"Riya Mehta","Mumbai, India","English + Hindi",1)
    pxCreatorCard(1132,"Tara Menon","Kochi, India","English + Malayalam",2)
    if t>6.1 {
        let off=CGFloat((1-pxEase((t-6.1)/0.55))*100)
        pxR(801+off,381,668,345,pxInk,20);pxPill("CREATOR VIEW",827+off,405,152,NSColor.white.withAlphaComponent(0.13),pxWhite)
        pxText("You're invited, Ananya.",827+off,455,30,pxWhite,.semibold,610,47);pxText("Everyday Essentials · Aroha Studio",827+off,501,19,NSColor.white.withAlphaComponent(0.65),.regular,610,35)
        pxLineDraw(827+off,550,1440+off,550,NSColor.white.withAlphaComponent(0.15));pxText("2 videos",827+off,570,22,pxWhite,.semibold,160,38);pxText("₹16,000 total",1024+off,570,22,pxWhite,.semibold,240,38);pxText("Terms v1",1281+off,575,17,pxPeach,.medium,160,30)
        pxButton(t>8.0 ? "Terms accepted" : "Accept terms v1",827+off,640,612)
        if t>8.0 {pxCheck(1386+off,657,1,pxWhite)}
        pxMoveCursor(ctx,t,6.7,8.0,1006,589,1278,664)
    } else {pxMoveCursor(ctx,t,2.8,5.0,900,550,503,679)}
}

private func pxStage(_ n: String,_ title: String,_ subtitle: String,_ x: CGFloat,_ y: CGFloat,_ active: Bool,_ complete: Bool) {
    pxCircle(x+20,y+22,20,complete ? pxGreen : active ? pxMint:pxWhite)
    if complete {pxCheck(x+12,y+16,1,pxWhite)} else {pxText(n,x+14,y+9,20,active ? pxGreen:pxMuted,.semibold,33,32)}
    pxText(title,x+57,y-1,23,active || complete ? pxInk:pxMuted,.semibold,420,40);pxText(subtitle,x+57,y+39,17,pxMuted,.regular,400,56)
}
private func pxMobile(_ ctx: CGContext,_ t: Double) {
    pxTitle("03 / Make great work","A focused workspace, wherever creators are.","Clear next steps. Mobile submissions. Every draft connected to its assignment.")
    pxText("For Ananya,\nit’s all in hand.",83,236,43,pxInk,.semibold,487,130)
    pxStage("1","Know what’s next","Your brief, fee, and deadline together.",84,415,true,true)
    pxStage("2","Submit your draft","Upload directly from your phone.",84,521,t>2,t>7.6)
    pxStage("3","Track the review","See when your work is ready.",84,627,t>7.6,t>10)
    pxR(628,161,353,621,pxInk,43);pxR(639,173,331,597,pxWhite,34)
    pxText("9:41",660,189,15,pxInk,.semibold,60,28);pxR(769,184,69,19,pxInk,12);pxR(918,192,23,10,pxInk,3)
    pxLogo(659,227,0.62);pxText("Project X",696,226,20,pxInk,.semibold,190,34);pxCircle(935,240,13,pxMint)
    pxText("Hi, Ananya",660,279,15,pxMuted,.regular,220,28);pxText("Your next great story.",659,307,24,pxInk,.semibold,287,70)
    pxR(659,366,291,104,pxBg,13);pxText("Everyday Essentials",676,382,20,pxInk,.semibold,259,35);pxText("Aroha Studio · 2 videos",676,419,15,pxMuted,.regular,259,28)
    pxText("First draft",660,493,20,pxInk,.semibold,260,33);pxText("Due 18 Nov · 6:00 PM IST",660,525,15,pxMuted,.regular,275,28)
    pxR(659,570,291,112,pxMint,14);pxR(674,586,48,64,pxPeach,7);pxBottle(684,593,28,52,pxPeach)
    pxText("essentials_v1.mp4",735,584,16,pxInk,.semibold,205,31)
    let progress=CGFloat(min(1,max(0,(t-2.6)/4.5)))
    let stat=t<2.6 ? "Ready to upload" : t<7.6 ? "Uploading · \(Int(progress*100))%" : t<9.5 ? "Processing your video" : "Ready for review"
    pxText(stat,735,615,14,pxGreen,.medium,210,28);pxR(735,651,196,6,pxGreen.withAlphaComponent(0.13),3);pxR(735,651,max(1,196*progress),6,pxGreen,3)
    pxButton(t>9.5 ? "Submitted for review" : t>7.6 ? "Processing…" : t>2.6 ? "Uploading…" : "Upload draft",659,701,291)
    pxR(1060,267,429,171,pxWhite,17);pxText("Your assignment",1086,291,22,pxInk,.semibold,380,40);pxText("2 vertical videos",1086,339,27,pxInk,.semibold,380,40);pxText("₹16,000 gross · 2 milestones",1086,386,18,pxMuted,.regular,380,33)
    pxR(1060,462,429,198,pxWhite,17);pxText("Everything stays connected",1086,489,22,pxInk,.semibold,375,60)
    pxCheck(1087,552);pxText("Accepted brief & terms",1118,546,18,pxMuted,.regular,330,34);pxCheck(1087,600);pxText("Versions & review updates",1118,593,18,pxMuted,.regular,330,34)
    if t<4.1 {pxMoveCursor(ctx,t,0.7,2.6,1035,713,850,724)}
    if t>9.5 {pxPill("Ready for brand review",1107,699,303)}
}

private func pxReview(_ ctx: CGContext,_ t: Double) {
    pxTitle("04 / Shape the story","Useful feedback. Clear decisions.","Review the exact version and keep every comment connected to the work.")
    pxShell(3,"Reviews  /  Everyday Essentials  /  Version 2")
    pxText("Ananya’s everyday routine",317,257,29,pxInk,.semibold,800,43);pxPill(t>8.9 ? "Version 2 approved" : "Awaiting review",1280,259,218)
    pxProductArt(319,326,647,344,0,min(t,8.9))
    pxPill(t>8.9 ? "Approved version" : "Playing preview",339,346,179,pxInk.withAlphaComponent(0.85),pxWhite)
    pxR(339,626,606,27,pxInk.withAlphaComponent(0.8),8);pxText(String(format:"00:%02d",Int(6+min(t,8.9)*2)),352,630,12,pxWhite,.medium,55,20);pxR(414,638,433,4,pxWhite.withAlphaComponent(0.25),2);pxR(414,638,CGFloat(100+min(t,8.9)*26),4,pxPeach,2);pxText("00:26",877,630,12,pxWhite,.medium,60,22)
    pxPill("Version 2 · Current",320,695,202);pxText("Submitted by Ananya Rao",543,701,17,pxMuted,.regular,410,32)
    pxR(996,326,501,360,pxBg,16);pxText("Review conversation",1020,349,22,pxInk,.semibold,452,38)
    pxCircle(1040,416,17,pxPeach);pxText("M",1033,406,16,pxInk,.semibold,25,30);pxText("Mira",1067,399,18,pxInk,.semibold,160,30);pxPill("00:12 · v1",1334,398,133,pxWhite,pxMuted)
    pxText("Let’s hold the product shot a little\nlonger so the label is easy to read.",1021,449,20,pxInk,.regular,452,90)
    pxLineDraw(1020,544,1468,544);pxAvatar(1040,586,18);pxText("Ananya",1067,566,18,pxInk,.semibold,200,31);pxText("Updated in version 2. Ready for review!",1021,611,18,pxMuted,.regular,452,60)
    pxButton(t>8.9 ? "Version 2 approved" : "Approve version 2",996,710,501)
    pxMoveCursor(ctx,t,6.8,8.9,1214,572,1280,733)
}

private func pxLibrary(_ ctx: CGContext,_ t: Double) {
    pxTitle("05 / Put good work to use","Great content, with the rights to use it.","Keep approved versions and agreed usage terms together in a searchable library.")
    pxShell(4,"Content library  /  Everyday Essentials")
    pxText("Your content, ready to work",319,259,29,pxInk,.semibold,850,44);pxPill("1 usable asset",1334,259,164)
    pxR(319,327,526,403,pxWhite,16);pxStroke(319,327,526,403,pxLine,16);pxProductArt(335,343,494,258)
    pxText("Everyday routine · Version 2",340,616,24,pxInk,.semibold,480,42);pxText("Ananya Rao · Everyday Essentials",340,654,17,pxMuted,.regular,480,30);pxPill("Active license",340,690,153)
    pxR(876,327,621,403,pxBg,16);pxText("Usage rights",903,351,26,pxInk,.semibold,490,42);pxPill("Conditions met",1300,350,170)
    let labels=["CHANNEL","TERRITORY","LICENSE WINDOW","APPROVED ASSET"]
    let vals=["Instagram · Organic","India","20 Nov 2026 – 19 Feb 2027","Everyday routine · Version 2"]
    for i in 0..<4 { let y:CGFloat=414+CGFloat(i)*62;pxText(labels[i],903,y,12,pxMuted,.semibold,190,24);pxText(vals[i],1103,y-3,19,pxInk,.medium,365,40);if i<3 {pxLineDraw(903,y+42,1471,y+42)} }
    pxLineDraw(903,668,1471,668);pxCheck(905,693);pxText("Linked to accepted terms v1",935,686,18,pxGreen,.medium,390,34)
    pxMoveCursor(ctx,t,3,5.5,705,682,1114,501)
}

private func pxPayments(_ ctx: CGContext,_ t: Double) {
    pxTitle("06 / Keep compensation clear","Creators know where their payment stands.","A visible obligation, an agreed due date, and a separate finance review.")
    pxShell(5,"Payments  /  Everyday Essentials","Finance workspace")
    pxText("Ananya Rao · Campaign payment",319,259,29,pxInk,.semibold,970,44)
    pxR(319,327,543,392,pxInk,18);pxPill("CREATOR VIEW",346,350,156,NSColor.white.withAlphaComponent(0.12),pxWhite)
    pxText("Contractual fee",347,411,20,NSColor.white.withAlphaComponent(0.6),.regular,460,35);pxText("₹8,000",342,451,66,pxWhite,.semibold,460,90);pxText("Gross · First accepted deliverable",347,547,19,NSColor.white.withAlphaComponent(0.7),.regular,460,40)
    pxLineDraw(347,605,832,605,NSColor.white.withAlphaComponent(0.15));pxPill("Owed",347,635,88,pxMint,pxGreen);pxText("Due 27 Nov 2026",456,642,20,pxWhite,.medium,350,36)
    pxR(894,327,603,392,pxBg,18);pxText("Payment review",921,352,25,pxInk,.semibold,530,42);pxPill("Awaiting finance review",921,405,272,NSColor(srgbRed:0.99,green:0.91,blue:0.76,alpha:1),pxGold)
    pxCircle(940,489,15,pxGreen);pxCheck(932,483,1,pxWhite);pxText("Agreed fee recorded",973,474,21,pxInk,.semibold,480,37);pxText("Linked to accepted terms v1",973,508,17,pxMuted,.regular,480,30)
    pxCircle(940,575,15,pxWhite);pxStroke(925,560,30,30,pxGold,15,2);pxText("Finance review pending",973,559,21,pxInk,.semibold,470,39);pxText("Amount, due date, and evidence together",973,594,17,pxMuted,.regular,480,32)
    pxLineDraw(921,644,1467,644);pxText("Content approval and payment are tracked separately.",921,669,16,pxMuted,.regular,550,45)
    if t>4 {pxMoveCursor(ctx,t,4,6,1352,529,1134,421)}
}

private func pxReport(_ ctx: CGContext,_ t: Double) {
    if t>=6 {
        pxLogo(716,224,1.8);pxText("Project X",801,235,49,pxInk,.semibold,480,75)
        pxText("Good work,\nmade together.",330,344,79,pxInk,.semibold,1010,210)
        pxText("One shared journey, from brief to usable content.",331,574,27,pxMuted,.regular,1050,50)
        let labels=["Clear briefs","Connected reviews","Visible rights","Payment clarity"]
        for i in 0..<4 {let x:CGFloat=330+CGFloat(i)*233;pxPill(labels[i],x,675,218,i==0 ? pxMint:pxWhite,i==0 ? pxGreen:pxMuted)}
        return
    }
    pxTitle("07 / See what happens next","A campaign view that moves the work forward.","Understand each milestone and keep attention on the next useful action.")
    pxShell(0,"Overview  /  Everyday Essentials")
    pxText("Everyday Essentials",319,259,29,pxInk,.semibold,850,44);pxPill("Campaign progress",1277,259,220)
    let values=[4,3,2,1,1];let names=["Invitations","Accepted","Submissions","Approved","Usable assets"]
    let stageColors=[pxMuted,pxGreen,pxGreen,pxGreen,pxGreen]
    for i in 0..<5 {let x:CGFloat=319+CGFloat(i)*238;pxR(x,329,216,136,i==4 ? pxInk:pxBg,15);pxText(String(values[i]),x+21,345,49,i==4 ? pxWhite:stageColors[i],.semibold,180,70);pxText(names[i],x+22,419,17,i==4 ? NSColor.white.withAlphaComponent(0.7):pxMuted,.medium,185,34)}
    pxR(319,492,689,238,pxBg,15);pxText("A connected campaign",343,514,23,pxInk,.semibold,640,39)
    for i in 0..<5 {let x:CGFloat=357+CGFloat(i)*126;let h:CGFloat=CGFloat(values[i])*27;pxR(x,684-h,63,h, i==4 ? pxPeach:pxGreen.withAlphaComponent(0.25+CGFloat(i)*0.15),7);pxText(["Invite","Accept","Submit","Approve","Use"][i],x-10,698,14,pxMuted,.medium,103,27)}
    pxR(1034,492,463,238,pxMint,15);pxPill("NEXT ACTION",1060,516,145,pxWhite,pxGreen);pxText("One submission\nneeds your review.",1060,565,29,pxInk,.semibold,412,90);pxButton("Open review",1060,663,411)
    if t>2 {pxMoveCursor(ctx,t,2,4,1237,595,1296,688)}
}

func drawDemo(_ ctx: CGContext, _ time: Double) {
    pxR(0,0,1600,900,pxBg,0)
    if time<7 {pxIntro(ctx,time)}
    else if time<19 {pxBrief(ctx,time-7)}
    else if time<30 {pxDiscovery(ctx,time-19)}
    else if time<42 {pxMobile(ctx,time-30)}
    else if time<54 {pxReview(ctx,time-42)}
    else if time<66 {pxLibrary(ctx,time-54)}
    else if time<77 {pxPayments(ctx,time-66)}
    else {pxReport(ctx,time-77)}
    pxTopLabel()
}
