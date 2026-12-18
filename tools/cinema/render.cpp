// Offscreen renderer for Apple Silicon. Same shaders, meshes and frame data as the player.
#define GL_SILENCE_DEPRECATION
#include <OpenGL/OpenGL.h>
#include <OpenGL/gl3.h>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <fstream>
#include <string>
#include <vector>
#include <chrono>
using namespace std;

string readFile(const string &p){
    ifstream f(p,ios::binary);
    if(!f){fprintf(stderr,"Cannot open %s\n",p.c_str()); exit(1);}
    return string(istreambuf_iterator<char>(f),{});
}
int width,height; bool cinema,game;
float packet[508],reel;
float frameData[16];
struct Pass{
    GLuint id;
    Pass(const string &vs,const string &fs){
        id=glCreateProgram();
        for(int j=0;j<2;j++){
            auto name="build/legacy/shaders/"+(j?fs+".frag":vs+".vert");
            auto src=string("#version 410 core\n")+(cinema?"#define CINEMA 1\n":"")+readFile("build/legacy/shaders/common.glsl")+readFile(name);
            const char* p=src.c_str();
            auto s=glCreateShader(j?GL_FRAGMENT_SHADER:GL_VERTEX_SHADER);
            glShaderSource(s,1,&p,NULL);glCompileShader(s);
            GLint ok;glGetShaderiv(s,GL_COMPILE_STATUS,&ok);
            if(!ok){ char err[4096]={};glGetShaderInfoLog(s,sizeof(err),NULL,err);fprintf(stderr,"%s\n%s\n",name.c_str(),err);exit(1);}
            glAttachShader(id,s);glDeleteShader(s);
        }
        glLinkProgram(id);
        GLint ok;glGetProgramiv(id,GL_LINK_STATUS,&ok);
        if(!ok){char err[4096]={};glGetProgramInfoLog(id,sizeof(err),NULL,err);fprintf(stderr,"%s %s\n%s\n",vs.c_str(),fs.c_str(),err);exit(1);}
        glUseProgram(id);
        glUniform1i(glGetUniformLocation(id,"noiseMap"),0);
        glUniform1i(glGetUniformLocation(id,"imageMap"),1);
        glUniform1i(glGetUniformLocation(id,"titles"),2);
        glUniform1i(glGetUniformLocation(id,"captions"),3);
        glUniform2f(glGetUniformLocation(id,"res"),width,height);
    }
    void use(float mirror){
        glUseProgram(id);
        glUniform4fv(glGetUniformLocation(id,"camera[0]"),4,frameData);
        glUniform1f(glGetUniformLocation(id,"mirror"),mirror);
        if(game){
            glUniform1f(glGetUniformLocation(id,"reel"),reel);
            set("tide",16);set("helm",20);set("eventFX",24);
            set("hitWater",28);set("beaconFX",32);set("callFX",36);
        }
    }
    void set(const char* name,int offset,int count=1){
        glUniform4fv(glGetUniformLocation(id,name),count,packet+offset);
    }
};
struct Target{
    GLuint fbo,tex;int w,h;
    Target(int x,int y):w(x),h(y){
        glGenFramebuffers(1,&fbo);glBindFramebuffer(GL_FRAMEBUFFER,fbo);
        glGenTextures(1,&tex);glBindTexture(GL_TEXTURE_2D,tex);
        glTexImage2D(GL_TEXTURE_2D,0,GL_RGBA16F,w,h,0,GL_RGBA,GL_HALF_FLOAT,nullptr);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_WRAP_S,GL_CLAMP_TO_EDGE);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_WRAP_T,GL_CLAMP_TO_EDGE);
        glGenerateMipmap(GL_TEXTURE_2D);
        glFramebufferTexture2D(GL_FRAMEBUFFER,GL_COLOR_ATTACHMENT0,GL_TEXTURE_2D,tex,0);
        GLuint dep;glGenRenderbuffers(1,&dep);glBindRenderbuffer(GL_RENDERBUFFER,dep);
        glRenderbufferStorage(GL_RENDERBUFFER,GL_DEPTH_COMPONENT24,w,h);
        glFramebufferRenderbuffer(GL_FRAMEBUFFER,GL_DEPTH_ATTACHMENT,GL_RENDERBUFFER,dep);
        if(glCheckFramebufferStatus(GL_FRAMEBUFFER)!=GL_FRAMEBUFFER_COMPLETE)exit(3);
    }
    void begin(){
        glBindFramebuffer(GL_FRAMEBUFFER,fbo);glViewport(0,0,w,h);
        glClear(GL_DEPTH_BUFFER_BIT|GL_COLOR_BUFFER_BIT);
    }
    void sample(){
        glBindTexture(GL_TEXTURE_2D,tex);glGenerateMipmap(GL_TEXTURE_2D);
    }
};
int main(int argc,char**argv){
    if(argc<5){fprintf(stderr,"render width height first_frame count [fps]\n"); return 1;}
    cinema=getenv("TIDE_CINEMA")!=nullptr;
    game=getenv("TIDE_GAME")!=nullptr;
    width=atoi(argv[1]);height=atoi(argv[2]);int start=atoi(argv[3]),count=atoi(argv[4]),fps=argc>5?atoi(argv[5]):24;
    if(start<0||count<1||fps<1||48%fps||start+count>28*fps||width<2||height<2)return 2;
    CGLPixelFormatAttribute attr[]={kCGLPFAOpenGLProfile,(CGLPixelFormatAttribute)0x4100,kCGLPFAAccelerated,(CGLPixelFormatAttribute)0};
    CGLPixelFormatObj pf; GLint n; CGLContextObj ctx;
    CGLChoosePixelFormat(attr,&pf,&n);if(!n){fprintf(stderr,"No accelerated OpenGL context\n");return 1;}
    CGLCreateContext(pf,0,&ctx);CGLSetCurrentContext(ctx);
    fprintf(stderr,"%s // %d x %d\n",glGetString(GL_RENDERER),width,height);
    GLuint vao,vbo,ebo,rng;
    glGenVertexArrays(1,&vao);glBindVertexArray(vao);
    string data=readFile("build/legacy/sculpture.bin"),cams=readFile(game?"build/replay.bin":"assets/cameras.bin");uint32_t nv=0;
    memcpy(&nv,data.data(),4); int size=nv*16,ni=(data.size()-size-4)/4;
    int animal=0;
    if(game){
        while(animal<ni){
            uint32_t index;int16_t material;
            memcpy(&index,data.data()+4+size+animal*4,4);
            memcpy(&material,data.data()+4+index*16+6,2);
            if(material>=1280)break;
            animal+=3;
        }
        if(cams.size()!=48*28*sizeof(packet))return 3;
    }
    glGenBuffers(1,&vbo);glBindBuffer(GL_ARRAY_BUFFER,vbo);glBufferData(GL_ARRAY_BUFFER,size,data.data()+4,GL_STATIC_DRAW);
    glGenBuffers(1,&ebo);glBindBuffer(GL_ELEMENT_ARRAY_BUFFER,ebo);glBufferData(GL_ELEMENT_ARRAY_BUFFER,ni*4,data.data()+size+4,GL_STATIC_DRAW);
    for(int j=0;j<2;j++){glEnableVertexAttribArray(j);glVertexAttribPointer(j,4,GL_SHORT,GL_TRUE,16,(const void*)(uintptr_t)(j*8));}
    uint32_t seed=417;vector<unsigned char> noise(256*256*4);
    for(auto &c:noise){seed=1664525u*seed+1013904223u;c=seed>>24;}
    glGenTextures(1,&rng);glBindTexture(GL_TEXTURE_2D,rng);
    glTexImage2D(GL_TEXTURE_2D,0,GL_RGBA8,256,256,0,GL_RGBA,GL_UNSIGNED_BYTE,noise.data());
    glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
    if(cinema){
        GLuint title;auto raw=readFile("build/lettering.raw");
        glActiveTexture(GL_TEXTURE2);glGenTextures(1,&title);glBindTexture(GL_TEXTURE_2D,title);
        glTexImage2D(GL_TEXTURE_2D,0,GL_R8,2048,1024,0,GL_RED,GL_UNSIGNED_BYTE,raw.data());
        glGenerateMipmap(GL_TEXTURE_2D);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
    }
    if(game&&cinema){
        GLuint words;auto raw=readFile("build/captions.raw");
        glActiveTexture(GL_TEXTURE3);glGenTextures(1,&words);glBindTexture(GL_TEXTURE_2D,words);
        glTexImage2D(GL_TEXTURE_2D,0,GL_R8,1536,1728,0,GL_RED,GL_UNSIGNED_BYTE,raw.data());
        glGenerateMipmap(GL_TEXTURE_2D);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);
        glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
    }
    glActiveTexture(GL_TEXTURE1);
    Target reflection(width/2,height/2),beauty(width,height),out(width,height);
    Pass sky("quad","sky"),relief("mount","mount"),sculpt("model","model"),fish("school","school"),spray("speck","speck"),wake("wake","wake"),ocean("quad","sea"),film("quad","grade");
    Pass horizon("horizon","horizon"),current("current","current"),portal("portal","portal"),medusa("medusa","medusa");
    glDepthFunc(GL_LEQUAL);glEnable(GL_PROGRAM_POINT_SIZE);glPixelStorei(GL_PACK_ALIGNMENT,1);
    vector<unsigned char> buffer(width*height*3);
    auto tick=chrono::steady_clock::now();
    auto draw=[&](float m){
        bool sub=frameData[14]<1.5;
        if(game){
            glEnable(GL_DEPTH_TEST);
            sky.use(m);glDrawArrays(GL_TRIANGLES,0,3);
            horizon.use(m);
            if(sub){
                glEnable(GL_BLEND);glBlendFunc(GL_SRC_ALPHA,GL_ONE_MINUS_SRC_ALPHA);
                glDrawArraysInstanced(GL_TRIANGLE_STRIP,0,322,128);glDisable(GL_BLEND);
            }else glDrawArraysInstanced(GL_TRIANGLE_STRIP,0,1026,32);
            if(m<0)return;
            if(!sub){
                glDepthMask(GL_FALSE);ocean.use(m);glDrawArrays(GL_TRIANGLES,0,3);glDepthMask(GL_TRUE);
            }
            sculpt.use(m);glDrawElements(GL_TRIANGLES,sub?animal:ni,GL_UNSIGNED_INT,0);
            for(int off=492;off<508;off+=8)if(packet[off+3]>0){
                sculpt.set("calf",off);sculpt.set("gait",off+4);
                glDrawElements(GL_TRIANGLES,animal,GL_UNSIGNED_INT,0);
            }
            glUniform4f(glGetUniformLocation(sculpt.id,"calf"),0,0,0,0);
            fish.use(m);glDrawArraysInstanced(GL_TRIANGLES,0,36,1224);
            glEnable(GL_BLEND);glBlendFunc(GL_ONE,GL_ONE);glDepthMask(GL_FALSE);
            if(sub){medusa.use(m);glDrawArraysInstanced(GL_TRIANGLE_STRIP,0,74,26*37);}
            int gates=0;
            while(gates<4&&packet[488+gates]!=0)gates++;
            if(gates){
                portal.use(m);portal.set("gates[0]",472,4);portal.set("gateSize",488);
                glDrawArraysInstanced(GL_TRIANGLE_STRIP,0,322,gates);
            }
            current.use(m);current.set("plumes[0]",40,28);current.set("pearls[0]",152,80);
            glDrawArrays(GL_POINTS,0,14300);
            glDepthMask(GL_TRUE);glDisable(GL_BLEND);
            return;
        }
        glDisable(GL_DEPTH_TEST);sky.use(m);glDrawArrays(GL_TRIANGLES,0,3);
        glEnable(GL_DEPTH_TEST);
        if(!sub){
            relief.use(m);glDrawArraysInstanced(GL_TRIANGLE_STRIP,0,2048,190);
            if(m>0){ocean.use(m);glDrawArrays(GL_TRIANGLES,0,3);}
        }
        sculpt.use(m);glDrawElements(GL_TRIANGLES,ni,GL_UNSIGNED_INT,0);
        fish.use(m);glDrawArraysInstanced(GL_TRIANGLES,0,36,1800);
        glEnable(GL_BLEND);glBlendFunc(GL_ONE,GL_ONE);glDepthMask(GL_FALSE);
        if(!sub){wake.use(m);glDrawArraysInstanced(GL_TRIANGLE_STRIP,0,1026,106);}
        spray.use(m);glDrawArrays(GL_POINTS,0,40000);
        glDepthMask(GL_TRUE);glDisable(GL_BLEND);
    };
    for(int i=start;i<start+count;i++){
        int samples=(cinema&&fps==24)?2:1;
        out.begin();
        for(int j=0;j<samples;j++){
        if(game){
            int sample=i*48/fps+j;
            reel=float(sample)/48;
            memcpy(packet,cams.data()+sizeof(packet)*sample,sizeof(packet));
            memcpy(frameData,packet,sizeof(frameData));
        }else memcpy(frameData,cams.data()+64*(i*48/fps+j),64);
        if(frameData[14]>=1.5){reflection.begin();draw(-1);reflection.sample();}
        beauty.begin();draw(1);beauty.sample();
        glBindFramebuffer(GL_FRAMEBUFFER,out.fbo);
        if(j){glEnable(GL_BLEND);glBlendColor(.5,.5,.5,.5);glBlendFunc(GL_CONSTANT_ALPHA,GL_ONE_MINUS_CONSTANT_ALPHA);}
        glDisable(GL_DEPTH_TEST);film.use(1);glDrawArrays(GL_TRIANGLES,0,3);
        glDisable(GL_BLEND);
        }
        glReadPixels(0,0,width,height,GL_RGB,GL_UNSIGNED_BYTE,buffer.data());
        fwrite(buffer.data(),1,buffer.size(),stdout);
        if(i%24==0 || i==start+count-1)fprintf(stderr,"Frame %d  %.2fs  err=%x\n",i,chrono::duration<double>(chrono::steady_clock::now()-tick).count(),glGetError());
    }
}
