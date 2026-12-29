#include "pagestride.h"
#include <assert.h>
#include <stdlib.h>
#include <string.h>
int main(void) {
    const char *text="Item\tCount\nTea\t12";
    text="Example (PDF)";
    const uint8_t *data=(const uint8_t *) text;
    uint8_t tiny[1]={99};
    int32_t size=ps_pdf(data,strlen(text),tiny,0);
    assert(size>100);
    assert(ps_pdf(data,strlen(text),tiny,1)==-2 && tiny[0]==99);
    uint8_t *file=malloc(size);
    assert(file && ps_pdf(data,strlen(text),file,size)==size);
    free(file);
    uint32_t keys[]={0,0,0,0};
    int32_t values[]={2,3};
    uint8_t ok[]={1,1};
    int64_t cells[8];
    assert(ps_pivot(keys,4,values,2,ok,2,1,1,cells,8)==1 && cells[6]==5 && cells[7]==2);
    return 0;
}
